package com.airtrace.controller;

import com.airtrace.entity.Anomaly;
import com.airtrace.entity.User;
import com.airtrace.entity.enums.AnomalyStatus;
import com.airtrace.exception.ResourceNotFoundException;
import com.airtrace.repository.AnomalyRepository;
import com.airtrace.repository.UserRepository;
import com.airtrace.service.AuditService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/anomalies")
@PreAuthorize("hasAnyAuthority('ROLE_STAFF', 'ROLE_OPERATIONS_MANAGER', 'ROLE_ADMIN')")
public class AnomalyController {

    @Autowired
    private AnomalyRepository anomalyRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private AuditService auditService;

    @GetMapping
    public ResponseEntity<List<Anomaly>> getAnomalies(@RequestParam(value = "status", required = false) AnomalyStatus status) {
        if (status != null) {
            return ResponseEntity.ok(anomalyRepository.findByStatus(status));
        }
        return ResponseEntity.ok(anomalyRepository.findAll());
    }

    @PutMapping("/{id}/acknowledge")
    public ResponseEntity<Anomaly> acknowledgeAnomaly(@PathVariable("id") Long id) {
        return updateAnomalyStatus(id, AnomalyStatus.ACKNOWLEDGED, "Acknowledged by staff");
    }

    @PutMapping("/{id}/investigate")
    public ResponseEntity<Anomaly> investigateAnomaly(@PathVariable("id") Long id, @RequestParam(value = "notes", required = false) String notes) {
        return updateAnomalyStatus(id, AnomalyStatus.INVESTIGATING, notes);
    }

    @PutMapping("/{id}/resolve")
    public ResponseEntity<Anomaly> resolveAnomaly(@PathVariable("id") Long id, @RequestParam(value = "notes", required = false) String notes) {
        return updateAnomalyStatus(id, AnomalyStatus.RESOLVED, notes);
    }

    @PutMapping("/{id}/false-positive")
    public ResponseEntity<Anomaly> markFalsePositive(@PathVariable("id") Long id, @RequestParam(value = "notes", required = false) String notes) {
        return updateAnomalyStatus(id, AnomalyStatus.FALSE_POSITIVE, notes);
    }

    private ResponseEntity<Anomaly> updateAnomalyStatus(Long id, AnomalyStatus status, String notes) {
        Anomaly anomaly = anomalyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Anomaly not found with ID: " + id));

        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        User staffUser = userRepository.findByUsername(username).orElse(null);

        AnomalyStatus prev = anomaly.getStatus();
        anomaly.setStatus(status);
        if (notes != null && !notes.isEmpty()) {
            anomaly.setInvestigationNotes(notes);
        }
        if (status == AnomalyStatus.RESOLVED || status == AnomalyStatus.FALSE_POSITIVE) {
            anomaly.setResolvedAt(LocalDateTime.now());
            anomaly.setResolvedBy(staffUser);
        }

        Anomaly updated = anomalyRepository.save(anomaly);
        auditService.logAction(username, "STAFF", "UPDATE_ANOMALY", "Anomaly", anomaly.getAnomalyId(), prev.name(), status.name(), null);

        return ResponseEntity.ok(updated);
    }
}
