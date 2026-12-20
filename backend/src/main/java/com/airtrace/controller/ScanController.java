package com.airtrace.controller;

import com.airtrace.dto.ScanRequest;
import com.airtrace.dto.ScanResponse;
import com.airtrace.entity.BaggageEvent;
import com.airtrace.repository.BaggageEventRepository;
import com.airtrace.service.EventProcessingService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/scans")
public class ScanController {

    @Autowired
    private EventProcessingService eventProcessingService;

    @Autowired
    private BaggageEventRepository baggageEventRepository;

    @PostMapping
    @PreAuthorize("hasAnyAuthority('ROLE_STAFF', 'ROLE_OPERATIONS_MANAGER', 'ROLE_ADMIN')")
    public ResponseEntity<ScanResponse> processScan(@Valid @RequestBody ScanRequest scanRequest) {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        return ResponseEntity.ok(eventProcessingService.processScanEvent(scanRequest, username));
    }

    @GetMapping("/{baggageId}")
    public ResponseEntity<List<BaggageEvent>> getEventsForBaggage(@PathVariable("baggageId") String baggageId) {
        return ResponseEntity.ok(baggageEventRepository.findByBaggageBaggageIdOrderByTimestampAsc(baggageId));
    }
}
