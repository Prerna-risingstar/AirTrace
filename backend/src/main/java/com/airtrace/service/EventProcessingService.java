package com.airtrace.service;

import com.airtrace.dto.ScanRequest;
import com.airtrace.dto.ScanResponse;
import com.airtrace.entity.*;
import com.airtrace.entity.enums.BaggageStatus;
import com.airtrace.entity.enums.SeverityLevel;
import com.airtrace.exception.InvalidStateTransitionException;
import com.airtrace.exception.ResourceNotFoundException;
import com.airtrace.repository.*;
import com.airtrace.statemachine.BaggageStateMachine;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
public class EventProcessingService {

    @Autowired
    private BaggageRepository baggageRepository;

    @Autowired
    private BaggageEventRepository baggageEventRepository;

    @Autowired
    private AirportRepository airportRepository;

    @Autowired
    private CheckpointRepository checkpointRepository;

    @Autowired
    private FlightRepository flightRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private BaggageStateMachine stateMachine;

    @Autowired
    private AnomalyDetectionService anomalyDetectionService;

    @Autowired
    private PriorityEngineService priorityEngineService;

    @Autowired
    private AuditService auditService;

    @Autowired
    private NotificationRepository notificationRepository;

    @Autowired
    private ObjectMapper objectMapper;

    @Transactional
    public ScanResponse processScanEvent(ScanRequest req, String staffUsername) {
        Baggage baggage = baggageRepository.findByBaggageId(req.getBaggageId())
                .orElseThrow(() -> new ResourceNotFoundException("Baggage not found with ID: " + req.getBaggageId()));

        Airport airport = airportRepository.findByCode(req.getAirportCode())
                .orElseThrow(() -> new ResourceNotFoundException("Airport not found: " + req.getAirportCode()));

        Checkpoint checkpoint = null;
        if (req.getCheckpointId() != null) {
            checkpoint = checkpointRepository.findById(req.getCheckpointId()).orElse(null);
        } else if (req.getCheckpointName() != null) {
            checkpoint = checkpointRepository.findByAirportCode(req.getAirportCode()).stream()
                    .filter(c -> c.getName().equalsIgnoreCase(req.getCheckpointName()))
                    .findFirst().orElse(null);
        }

        Flight flight = null;
        if (req.getFlightNumber() != null && !req.getFlightNumber().isEmpty()) {
            flight = flightRepository.findByFlightNumber(req.getFlightNumber()).orElse(null);
        }

        User staffUser = null;
        if (staffUsername != null) {
            staffUser = userRepository.findByUsername(staffUsername).orElse(null);
        }

        BaggageStatus previousStatus = baggage.getStatus();
        BaggageStatus targetStatus;

        try {
            targetStatus = stateMachine.determineNextStatus(req.getEventType(), previousStatus);
        } catch (InvalidStateTransitionException e) {
            // Log rejection and audit log
            auditService.logAction(staffUsername != null ? staffUsername : "SCANNER_SIM", "STAFF", "SCAN_REJECTED", "Baggage", baggage.getBaggageId(), previousStatus.name(), "REJECTED: " + e.getMessage(), null);

            return ScanResponse.builder()
                    .baggageId(baggage.getBaggageId())
                    .accepted(false)
                    .message("🚨 Scan rejected: " + e.getMessage())
                    .newStatus(previousStatus)
                    .anomalyDetected(true)
                    .anomalyType("INVALID_STATE_TRANSITION")
                    .anomalyDescription(e.getMessage())
                    .riskScore(baggage.getRiskScore())
                    .riskSeverity(baggage.getRiskSeverity())
                    .build();
        }

        // Generate Event ID
        String eventId = "EVT-" + System.currentTimeMillis() % 1000000;

        BaggageEvent event = BaggageEvent.builder()
                .eventId(eventId)
                .baggage(baggage)
                .airport(airport)
                .checkpoint(checkpoint)
                .flight(flight)
                .eventType(req.getEventType())
                .timestamp(LocalDateTime.now())
                .staffUser(staffUser)
                .deviceId(req.getDeviceId() != null ? req.getDeviceId() : "SCANNER-TERM-01")
                .metadata(req.getMetadata())
                .build();

        baggageEventRepository.save(event);

        // Update Baggage entity current location and state
        baggage.setStatus(targetStatus);
        baggage.setCurrentAirport(airport);
        if (checkpoint != null) {
            baggage.setCurrentCheckpoint(checkpoint);
        }
        if (targetStatus == BaggageStatus.ARRIVED || targetStatus == BaggageStatus.UNLOADED || targetStatus == BaggageStatus.READY_FOR_CLAIM || targetStatus == BaggageStatus.CLAIMED) {
            String beltLabel = checkpoint != null ? checkpoint.getName() : req.getCheckpointName();
            if (beltLabel != null && !beltLabel.isBlank()) {
                baggage.setClaimBelt(airport.getCode() + " • " + beltLabel);
            }
        }
        if (flight != null) baggage.setCurrentFlight(flight);

        // Update checkpoint load if applicable
        if (checkpoint != null) {
            int load = checkpoint.getCurrentLoad() != null ? checkpoint.getCurrentLoad() + 1 : 1;
            checkpoint.setCurrentLoad(load);
            checkpointRepository.save(checkpoint);
        }

        // Run Anomaly Detection Engine
        List<Anomaly> detectedAnomalies = anomalyDetectionService.checkAndDetectAnomalies(baggage, event, flight, airport, checkpoint);

        // Update processing priority
        priorityEngineService.updatePriority(baggage);
        baggageRepository.save(baggage);

        auditService.logAction(staffUsername != null ? staffUsername : "SCANNER_SIM", "STAFF", "SCANNED", "Baggage", baggage.getBaggageId(), previousStatus.name(), targetStatus.name(), null);

        if (baggage.getPassenger() != null) {
            notificationRepository.save(Notification.builder()
                    .user(baggage.getPassenger())
                    .baggage(baggage)
                    .title("Baggage " + targetStatus.name().replace("_", " "))
                    .message(String.format("Bag %s scanned at %s (%s). Status: %s",
                            baggage.getBaggageId(),
                            airport.getCode(),
                            checkpoint != null ? checkpoint.getName() : "Terminal",
                            targetStatus.name()))
                    .type(!detectedAnomalies.isEmpty() ? "ANOMALY_ALERT" : "BAGGAGE_UPDATE")
                    .build());
        }

        List<String> riskReasons = new ArrayList<>();
        try {
            if (baggage.getRiskReasonsJson() != null) {
                riskReasons = objectMapper.readValue(baggage.getRiskReasonsJson(), List.class);
            }
        } catch (Exception ignored) {}

        boolean hasAnomaly = !detectedAnomalies.isEmpty();
        String anomalyTypeStr = hasAnomaly ? detectedAnomalies.get(0).getType().name() : null;
        String anomalyDescStr = hasAnomaly ? detectedAnomalies.get(0).getDescription() : null;

        return ScanResponse.builder()
                .eventId(eventId)
                .baggageId(baggage.getBaggageId())
                .accepted(true)
                .message(hasAnomaly ? "⚠️ Scan accepted with anomaly detected" : "✓ Scan accepted and state updated to " + targetStatus.name())
                .newStatus(targetStatus)
                .anomalyDetected(hasAnomaly)
                .anomalyType(anomalyTypeStr)
                .anomalyDescription(anomalyDescStr)
                .riskScore(baggage.getRiskScore() != null ? baggage.getRiskScore() : 0)
                .riskSeverity(baggage.getRiskSeverity() != null ? baggage.getRiskSeverity() : SeverityLevel.LOW)
                .riskReasons(riskReasons)
                .build();
    }
}
