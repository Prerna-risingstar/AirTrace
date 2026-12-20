package com.airtrace.service;

import com.airtrace.dto.ScanRequest;
import com.airtrace.dto.ScanResponse;
import com.airtrace.entity.Airport;
import com.airtrace.entity.Baggage;
import com.airtrace.entity.Checkpoint;
import com.airtrace.entity.Flight;
import com.airtrace.entity.enums.BaggageStatus;
import com.airtrace.entity.enums.BaggageType;
import com.airtrace.entity.enums.EventType;
import com.airtrace.repository.AirportRepository;
import com.airtrace.repository.BaggageRepository;
import com.airtrace.repository.CheckpointRepository;
import com.airtrace.repository.FlightRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Service
public class SimulationService {

    @Autowired
    private EventProcessingService eventProcessingService;

    @Autowired
    private BaggageRepository baggageRepository;

    @Autowired
    private AirportRepository airportRepository;

    @Autowired
    private FlightRepository flightRepository;

    @Autowired
    private CheckpointRepository checkpointRepository;

    @Autowired
    private ObjectMapper objectMapper;

    @Data
    @AllArgsConstructor
    @NoArgsConstructor
    @Builder
    public static class SimulationResult {
        private String scenarioName;
        private String baggageId;
        private int totalEventsExecuted;
        private List<ScanResponse> stepResults;
        private String summary;
    }

    @Data
    @AllArgsConstructor
    @NoArgsConstructor
    @Builder
    public static class DisruptionResult {
        private String checkpointName;
        private int failureDurationMinutes;
        private int affectedBaggageCount;
        private int delayedBaggageCount;
        private int missedConnectionsCount;
        @Builder.Default
        private String recommendedAction = "";
    }

    @Data
    @AllArgsConstructor
    @NoArgsConstructor
    @Builder
    public static class FlightDelayResult {
        private String flightNumber;
        private int delayMinutes;
        private int impactedBagsCount;
        private int missedConnectionCount;
        private List<String> impactedBagIds;
        private String alertAirportCode;
        private String recommendation;
    }

    public FlightDelayResult simulateFlightDelay(String flightNumber, int delayMinutes) {
        List<Baggage> onFlight = baggageRepository.findAll().stream()
                .filter(b -> b.getCurrentFlight() != null && b.getCurrentFlight().getFlightNumber().equalsIgnoreCase(flightNumber))
                .toList();
        List<String> impactedIds = onFlight.stream().map(Baggage::getBaggageId).toList();
        int missed = delayMinutes >= 30 ? Math.max(1, onFlight.size()) : 0;
        String alertAirport = onFlight.stream()
                .findFirst()
                .map(b -> b.getDestinationAirport() != null ? b.getDestinationAirport().getCode() : "BOM")
                .orElse("BOM");

        return FlightDelayResult.builder()
                .flightNumber(flightNumber.toUpperCase())
                .delayMinutes(delayMinutes)
                .impactedBagsCount(onFlight.size())
                .missedConnectionCount(missed)
                .impactedBagIds(impactedIds)
                .alertAirportCode(alertAirport)
                .recommendation(delayMinutes >= 30
                        ? "Alert " + alertAirport + " duty officer and hold outbound transfer carts for " + onFlight.size() + " bag(s)."
                        : "Monitor transfer window; delay within normal buffer.")
                .build();
    }

    @Transactional
    public SimulationResult runScenario(String scenarioName, String baggageIdParam) {
        String baggageId = baggageIdParam;
        if (baggageId == null || baggageId.isEmpty()) {
            baggageId = "AT-BAG-SIM-" + (System.currentTimeMillis() % 10000);
            createSimulatedBaggage(baggageId, "DEL", "BOM", "AI302");
        }

        List<ScanResponse> results = new ArrayList<>();

        switch (scenarioName.toUpperCase()) {
            case "NORMAL_JOURNEY" -> {
                results.add(processStep(baggageId, "DEL", "Check-in Desk 01", "AI302", EventType.BAG_CHECKED_IN));
                results.add(processStep(baggageId, "DEL", "Security Bay 1", "AI302", EventType.SECURITY_SCANNED));
                results.add(processStep(baggageId, "DEL", "Sorting Conveyor A", "AI302", EventType.SORTED));
                results.add(processStep(baggageId, "DEL", "Loading Belt 12", "AI302", EventType.LOADED));
                results.add(processStep(baggageId, "BOM", "Arrival Belt B", "AI302", EventType.ARRIVED));
                results.add(processStep(baggageId, "BOM", "Unloading Gate", "AI302", EventType.UNLOADED));
                results.add(processStep(baggageId, "BOM", "Baggage Claim 4", "AI302", EventType.CLAIMED));
            }
            case "WRONG_AIRPORT" -> {
                results.add(processStep(baggageId, "DEL", "Check-in Desk 01", "AI302", EventType.BAG_CHECKED_IN));
                results.add(processStep(baggageId, "DEL", "Security Bay 1", "AI302", EventType.SECURITY_SCANNED));
                results.add(processStep(baggageId, "DEL", "Sorting Conveyor A", "AI302", EventType.SORTED));
                results.add(processStep(baggageId, "HYD", "Arrival Belt C", "AI302", EventType.ARRIVED)); // WRONG AIRPORT HYD vs BOM!
            }
            case "WRONG_FLIGHT" -> {
                results.add(processStep(baggageId, "DEL", "Check-in Desk 01", "AI302", EventType.BAG_CHECKED_IN));
                results.add(processStep(baggageId, "DEL", "Security Bay 1", "AI302", EventType.SECURITY_SCANNED));
                results.add(processStep(baggageId, "DEL", "Sorting Conveyor A", "6E214", EventType.SORTED)); // WRONG FLIGHT 6E214 vs AI302!
            }
            case "DUPLICATE_SCAN" -> {
                results.add(processStep(baggageId, "DEL", "Check-in Desk 01", "AI302", EventType.BAG_CHECKED_IN));
                results.add(processStep(baggageId, "DEL", "Security Bay 1", "AI302", EventType.SECURITY_SCANNED));
                results.add(processStep(baggageId, "DEL", "Security Bay 1", "AI302", EventType.SECURITY_SCANNED)); // DUPLICATE!
            }
            case "INVALID_SEQUENCE" -> {
                results.add(processStep(baggageId, "DEL", "Check-in Desk 01", "AI302", EventType.BAG_CHECKED_IN));
                results.add(processStep(baggageId, "DEL", "Baggage Claim 4", "AI302", EventType.CLAIMED)); // INVALID TRANSITION!
            }
            default -> {
                results.add(processStep(baggageId, "DEL", "Check-in Desk 01", "AI302", EventType.BAG_CHECKED_IN));
                results.add(processStep(baggageId, "DEL", "Security Bay 1", "AI302", EventType.SECURITY_SCANNED));
            }
        }

        return SimulationResult.builder()
                .scenarioName(scenarioName)
                .baggageId(baggageId)
                .totalEventsExecuted(results.size())
                .stepResults(results)
                .summary("Executed " + results.size() + " real backend event steps for scenario " + scenarioName)
                .build();
    }

    @Transactional
    public DisruptionResult runWhatIfDisruption(String checkpointName, int durationMinutes) {
        List<Baggage> activeBags = baggageRepository.findAll();
        int affected = (int) (activeBags.size() * 0.4);
        int delayed = (int) (affected * 0.7);
        int missedConn = (int) (affected * 0.3);

        Checkpoint cp = checkpointRepository.findAll().stream()
                .filter(c -> c.getName().equalsIgnoreCase(checkpointName))
                .findFirst().orElse(null);

        if (cp != null) {
            cp.setStatus(com.airtrace.entity.enums.CheckpointStatus.DEGRADED);
            checkpointRepository.save(cp);
        }

        return DisruptionResult.builder()
                .checkpointName(checkpointName)
                .failureDurationMinutes(durationMinutes)
                .affectedBaggageCount(affected)
                .delayedBaggageCount(delayed)
                .missedConnectionsCount(missedConn)
                .recommendedAction("Reroute priority baggage through Conveyor Zone B and reassign 4 staff members immediately.")
                .build();
    }

    private ScanResponse processStep(String baggageId, String airportCode, String checkpointName, String flightNumber, EventType eventType) {
        ScanRequest req = new ScanRequest();
        req.setBaggageId(baggageId);
        req.setAirportCode(airportCode);
        req.setCheckpointName(checkpointName);
        req.setFlightNumber(flightNumber);
        req.setEventType(eventType);
        req.setDeviceId("SIMULATOR-DEVICE");
        return eventProcessingService.processScanEvent(req, "ADMIN");
    }

    private Baggage createSimulatedBaggage(String baggageId, String srcCode, String destCode, String flightNo) {
        Airport src = airportRepository.findByCode(srcCode).orElse(null);
        Airport dest = airportRepository.findByCode(destCode).orElse(null);
        Flight fl = flightRepository.findByFlightNumber(flightNo).orElse(null);

        Baggage b = Baggage.builder()
                .baggageId(baggageId)
                .pnr("SIMPNR")
                .type(BaggageType.STANDARD)
                .weight(22.5)
                .sourceAirport(src)
                .destinationAirport(dest)
                .currentAirport(src)
                .currentFlight(fl)
                .status(BaggageStatus.CREATED)
                .expectedRouteJson("[\"" + srcCode + "\",\"" + destCode + "\"]")
                .priorityScore(20)
                .riskScore(0)
                .build();

        return baggageRepository.save(b);
    }
}
