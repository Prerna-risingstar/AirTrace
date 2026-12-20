package com.airtrace.service;

import com.airtrace.entity.*;
import com.airtrace.entity.enums.*;
import com.airtrace.repository.*;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.*;

@Service
public class AnomalyDetectionService {
    private static final Logger logger = LoggerFactory.getLogger(AnomalyDetectionService.class);

    @Autowired
    private AnomalyRepository anomalyRepository;

    @Autowired
    private IncidentRepository incidentRepository;

    @Autowired
    private NotificationRepository notificationRepository;

    @Autowired
    private BaggageRepository baggageRepository;

    @Autowired
    private BaggageEventRepository eventRepository;

    @Autowired
    private RiskScoringService riskScoringService;

    @Autowired
    private ObjectMapper objectMapper;

    @Transactional
    public List<Anomaly> checkAndDetectAnomalies(Baggage baggage, BaggageEvent newEvent, Flight flight, Airport airport, Checkpoint checkpoint) {
        List<Anomaly> detectedAnomalies = new ArrayList<>();

        // 1. Check WRONG_AIRPORT
        if (baggage.getExpectedRouteJson() != null && !baggage.getExpectedRouteJson().isEmpty()) {
            try {
                List<String> expectedAirports = objectMapper.readValue(baggage.getExpectedRouteJson(), List.class);
                if (airport != null && !expectedAirports.contains(airport.getCode())) {
                    Anomaly anomaly = createAnomaly(
                            baggage, flight, airport,
                            AnomalyType.WRONG_AIRPORT,
                            String.format("Baggage %s scanned at %s, but expected route is %s", baggage.getBaggageId(), airport.getCode(), expectedAirports),
                            expectedAirports.toString(),
                            airport.getCode(),
                            50,
                            SeverityLevel.HIGH
                    );
                    detectedAnomalies.add(anomaly);
                }
            } catch (Exception e) {
                logger.error("Failed to parse expected route JSON", e);
            }
        }

        // 2. Check WRONG_FLIGHT
        if (baggage.getCurrentFlight() != null && flight != null) {
            if (!baggage.getCurrentFlight().getFlightNumber().equalsIgnoreCase(flight.getFlightNumber())) {
                Anomaly anomaly = createAnomaly(
                        baggage, flight, airport,
                        AnomalyType.WRONG_FLIGHT,
                        String.format("Baggage %s belongs to flight %s but was scanned for flight %s",
                                baggage.getBaggageId(), baggage.getCurrentFlight().getFlightNumber(), flight.getFlightNumber()),
                        baggage.getCurrentFlight().getFlightNumber(),
                        flight.getFlightNumber(),
                        50,
                        SeverityLevel.HIGH
                );
                detectedAnomalies.add(anomaly);
            }
        }

        // 3. Check DUPLICATE_SCAN
        Optional<BaggageEvent> lastEventOpt = eventRepository.findTopByBaggageIdOrderByTimestampDesc(baggage.getId());
        if (lastEventOpt.isPresent()) {
            BaggageEvent lastEvent = lastEventOpt.get();
            if (checkpoint != null && lastEvent.getCheckpoint() != null &&
                lastEvent.getCheckpoint().getId().equals(checkpoint.getId())) {
                long secondsBetween = Duration.between(lastEvent.getTimestamp(), newEvent.getTimestamp()).getSeconds();
                if (secondsBetween < 60) {
                    Anomaly anomaly = createAnomaly(
                            baggage, flight, airport,
                            AnomalyType.DUPLICATE_SCAN,
                            String.format("Duplicate scan detected at checkpoint %s within %d seconds", checkpoint.getName(), secondsBetween),
                            "Unique scan > 60s",
                            secondsBetween + "s gap",
                            10,
                            SeverityLevel.LOW
                    );
                    detectedAnomalies.add(anomaly);
                }
            }
        }

        // 4. Check MISSED_CONNECTION_RISK
        if (flight != null && flight.getDepartureTime() != null) {
            long minutesAvailable = Duration.between(LocalDateTime.now(), flight.getDepartureTime()).toMinutes();
            long estimatedProcessingTimeMinutes = 55; // standard transfer time
            if (minutesAvailable > 0 && minutesAvailable < estimatedProcessingTimeMinutes && 
                baggage.getStatus() != BaggageStatus.LOADED && baggage.getStatus() != BaggageStatus.IN_TRANSIT) {
                Anomaly anomaly = createAnomaly(
                        baggage, flight, airport,
                        AnomalyType.MISSED_CONNECTION_RISK,
                        String.format("Potential missed connection for Baggage %s. Flight %s departs in %d mins, estimated transfer takes %d mins.",
                                baggage.getBaggageId(), flight.getFlightNumber(), minutesAvailable, estimatedProcessingTimeMinutes),
                        estimatedProcessingTimeMinutes + " mins required",
                        minutesAvailable + " mins available",
                        60,
                        SeverityLevel.CRITICAL
                );
                detectedAnomalies.add(anomaly);
            }
        }

        // 5. Check CHECKPOINT_OVERLOAD
        if (checkpoint != null && checkpoint.getCapacity() != null && checkpoint.getCapacity() > 0 && checkpoint.getCurrentLoad() != null) {
            double utilization = ((double) checkpoint.getCurrentLoad() / checkpoint.getCapacity()) * 100.0;
            if (utilization >= 90.0) {
                Anomaly anomaly = createAnomaly(
                        baggage, flight, airport,
                        AnomalyType.CHECKPOINT_OVERLOAD,
                        String.format("Checkpoint '%s' is overloaded (Utilization: %.1f%%)", checkpoint.getName(), utilization),
                        "< 90% capacity",
                        String.format("%.1f%% capacity", utilization),
                        20,
                        SeverityLevel.MEDIUM
                );
                detectedAnomalies.add(anomaly);
            }
        }

        // Save detected anomalies and update risk score
        if (!detectedAnomalies.isEmpty()) {
            List<Anomaly> activeAnomalies = anomalyRepository.findByBaggageBaggageId(baggage.getBaggageId());
            activeAnomalies.addAll(detectedAnomalies);

            RiskScoringService.RiskEvaluation eval = riskScoringService.calculateRisk(activeAnomalies);
            baggage.setRiskScore(eval.getTotalScore());
            baggage.setRiskSeverity(eval.getSeverity());
            try {
                baggage.setRiskReasonsJson(objectMapper.writeValueAsString(eval.getReasons()));
            } catch (JsonProcessingException e) {
                logger.error("Failed to serialize risk reasons", e);
            }
            baggageRepository.save(baggage);

            // Auto-create incident if risk > 50 or critical severity
            for (Anomaly anomaly : detectedAnomalies) {
                if (anomaly.getRiskScore() >= 50 || anomaly.getSeverity() == SeverityLevel.HIGH || anomaly.getSeverity() == SeverityLevel.CRITICAL) {
                    createIncidentForAnomaly(anomaly);
                }

                // Send notification to passenger if passenger exists
                if (baggage.getPassenger() != null) {
                    Notification notif = Notification.builder()
                            .user(baggage.getPassenger())
                            .baggage(baggage)
                            .title("Baggage Alert: " + anomaly.getType().name())
                            .message("Alert for Bag " + baggage.getBaggageId() + ": " + anomaly.getDescription())
                            .type("ANOMALY_ALERT")
                            .isRead(false)
                            .build();
                    notificationRepository.save(notif);
                }
            }
        }

        return detectedAnomalies;
    }

    private Anomaly createAnomaly(Baggage baggage, Flight flight, Airport airport, AnomalyType type,
                                  String description, String expected, String actual, int score, SeverityLevel severity) {
        String anomalyId = "ANO-" + System.currentTimeMillis() % 100000;
        Anomaly anomaly = Anomaly.builder()
                .anomalyId(anomalyId)
                .baggage(baggage)
                .flight(flight)
                .airport(airport)
                .type(type)
                .description(description)
                .expectedValue(expected)
                .actualValue(actual)
                .riskScore(score)
                .severity(severity)
                .status(AnomalyStatus.OPEN)
                .detectedAt(LocalDateTime.now())
                .build();
        return anomalyRepository.save(anomaly);
    }

    private void createIncidentForAnomaly(Anomaly anomaly) {
        String incidentId = "INC-" + System.currentTimeMillis() % 100000;
        Incident incident = Incident.builder()
                .incidentId(incidentId)
                .anomaly(anomaly)
                .title("Incident: " + anomaly.getType() + " - " + (anomaly.getBaggage() != null ? anomaly.getBaggage().getBaggageId() : "General"))
                .severity(anomaly.getSeverity())
                .status(IncidentStatus.OPEN)
                .createdAt(LocalDateTime.now())
                .notes("Automatically generated incident from detected anomaly.")
                .build();
        incidentRepository.save(incident);
    }
}
