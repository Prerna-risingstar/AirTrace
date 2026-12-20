package com.airtrace.controller;

import com.airtrace.service.SimulationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/simulation")
@PreAuthorize("hasAnyAuthority('ROLE_STAFF', 'ROLE_OPERATIONS_MANAGER', 'ROLE_ADMIN')")
public class SimulationController {

    @Autowired
    private SimulationService simulationService;

    @GetMapping("/scenarios")
    public ResponseEntity<List<String>> getScenarios() {
        return ResponseEntity.ok(List.of(
                "NORMAL_JOURNEY",
                "WRONG_AIRPORT",
                "WRONG_FLIGHT",
                "DUPLICATE_SCAN",
                "INVALID_SEQUENCE",
                "MISSED_CONNECTION",
                "CHECKPOINT_OVERLOAD"
        ));
    }

    @PostMapping("/run")
    public ResponseEntity<SimulationService.SimulationResult> runSimulation(
            @RequestParam("scenario") String scenario,
            @RequestParam(value = "baggageId", required = false) String baggageId) {
        return ResponseEntity.ok(simulationService.runScenario(scenario, baggageId));
    }

    @PostMapping("/what-if")
    public ResponseEntity<SimulationService.DisruptionResult> runWhatIf(
            @RequestParam("checkpointName") String checkpointName,
            @RequestParam(value = "durationMinutes", defaultValue = "30") int durationMinutes) {
        return ResponseEntity.ok(simulationService.runWhatIfDisruption(checkpointName, durationMinutes));
    }

    @PostMapping("/flight-delay")
    public ResponseEntity<SimulationService.FlightDelayResult> simulateFlightDelay(
            @RequestParam("flightNumber") String flightNumber,
            @RequestParam(value = "delayMinutes", defaultValue = "45") int delayMinutes) {
        return ResponseEntity.ok(simulationService.simulateFlightDelay(flightNumber, delayMinutes));
    }
}
