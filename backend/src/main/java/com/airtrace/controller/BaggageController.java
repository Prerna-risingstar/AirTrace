package com.airtrace.controller;

import com.airtrace.dto.BaggageDto;
import com.airtrace.dto.BaggageRegistrationRequest;
import com.airtrace.entity.enums.BaggageStatus;
import com.airtrace.service.BaggageService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/baggage")
public class BaggageController {

    @Autowired
    private BaggageService baggageService;

    @PostMapping
    @PreAuthorize("hasAnyAuthority('ROLE_PASSENGER', 'ROLE_STAFF', 'ROLE_ADMIN')")
    public ResponseEntity<BaggageDto> registerBaggage(@Valid @RequestBody BaggageRegistrationRequest req) {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        return ResponseEntity.ok(baggageService.registerBaggage(req, username));
    }

    @GetMapping("/{id}")
    public ResponseEntity<BaggageDto> getBaggageById(@PathVariable("id") String baggageId) {
        return ResponseEntity.ok(baggageService.getBaggageById(baggageId));
    }

    @GetMapping("/{id}/verify")
    public ResponseEntity<BaggageService.JourneyVerificationResult> verifyJourney(@PathVariable("id") String baggageId) {
        return ResponseEntity.ok(baggageService.verifyJourney(baggageId));
    }

    @GetMapping("/my")
    @PreAuthorize("hasAnyAuthority('ROLE_PASSENGER', 'ROLE_ADMIN')")
    public ResponseEntity<List<BaggageDto>> getMyBaggage() {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        return ResponseEntity.ok(baggageService.getBaggageByPassenger(username));
    }

    @GetMapping
    @PreAuthorize("hasAnyAuthority('ROLE_STAFF', 'ROLE_OPERATIONS_MANAGER', 'ROLE_ADMIN')")
    public ResponseEntity<List<BaggageDto>> getAllBaggage(
            @RequestParam(value = "airportCode", required = false) String airportCode,
            @RequestParam(value = "flightNumber", required = false) String flightNumber,
            @RequestParam(value = "status", required = false) BaggageStatus status,
            @RequestParam(value = "minRisk", required = false) Integer minRisk) {
        return ResponseEntity.ok(baggageService.getAllBaggageFiltered(airportCode, flightNumber, status, minRisk));
    }

    @PostMapping("/report-missing")
    @PreAuthorize("hasAnyAuthority('ROLE_PASSENGER', 'ROLE_STAFF', 'ROLE_ADMIN')")
    public ResponseEntity<BaggageDto> reportMissing(
            @RequestParam("baggageId") String baggageId,
            @RequestParam(value = "lastKnownLocation", required = false) String lastKnownLocation,
            @RequestParam(value = "description", required = false) String description) {
        return ResponseEntity.ok(baggageService.reportMissing(baggageId, lastKnownLocation, description));
    }

    @PostMapping("/{id}/condition")
    @PreAuthorize("hasAnyAuthority('ROLE_STAFF', 'ROLE_OPERATIONS_MANAGER', 'ROLE_ADMIN')")
    public ResponseEntity<BaggageDto> updateCondition(
            @PathVariable("id") String baggageId,
            @RequestBody java.util.Map<String, String> body) {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        return ResponseEntity.ok(baggageService.updateCondition(
                baggageId,
                body.getOrDefault("conditionNotes", ""),
                body.get("conditionPhotoUrl"),
                username
        ));
    }
}
