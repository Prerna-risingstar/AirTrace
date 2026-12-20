package com.airtrace.controller;

import com.airtrace.entity.Incident;
import com.airtrace.entity.User;
import com.airtrace.entity.enums.IncidentStatus;
import com.airtrace.exception.ResourceNotFoundException;
import com.airtrace.repository.IncidentRepository;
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
@RequestMapping("/api/incidents")
@PreAuthorize("hasAnyAuthority('ROLE_STAFF', 'ROLE_OPERATIONS_MANAGER', 'ROLE_ADMIN')")
public class IncidentController {

    @Autowired
    private IncidentRepository incidentRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private AuditService auditService;

    @GetMapping
    public ResponseEntity<List<Incident>> getIncidents(@RequestParam(value = "status", required = false) IncidentStatus status) {
        if (status != null) {
            return ResponseEntity.ok(incidentRepository.findByStatus(status));
        }
        return ResponseEntity.ok(incidentRepository.findAll());
    }

    @PostMapping("/{id}/assign")
    public ResponseEntity<Incident> assignIncident(@PathVariable("id") Long id, @RequestParam("assigneeUsername") String assigneeUsername) {
        Incident incident = incidentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Incident not found: " + id));

        User assignee = userRepository.findByUsername(assigneeUsername)
                .orElseThrow(() -> new ResourceNotFoundException("Staff user not found: " + assigneeUsername));

        incident.setAssignedTo(assignee);
        incident.setStatus(IncidentStatus.INVESTIGATING);
        Incident saved = incidentRepository.save(incident);

        String currentUser = SecurityContextHolder.getContext().getAuthentication().getName();
        auditService.logAction(currentUser, "STAFF", "ASSIGN_INCIDENT", "Incident", incident.getIncidentId(), null, assigneeUsername, null);

        return ResponseEntity.ok(saved);
    }

    @PutMapping("/{id}/resolve")
    public ResponseEntity<Incident> resolveIncident(@PathVariable("id") Long id, @RequestParam(value = "notes", required = false) String notes) {
        Incident incident = incidentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Incident not found: " + id));

        IncidentStatus prev = incident.getStatus();
        incident.setStatus(IncidentStatus.RESOLVED);
        incident.setResolvedAt(LocalDateTime.now());
        if (notes != null) incident.setNotes(notes);

        Incident saved = incidentRepository.save(incident);

        String currentUser = SecurityContextHolder.getContext().getAuthentication().getName();
        auditService.logAction(currentUser, "STAFF", "RESOLVE_INCIDENT", "Incident", incident.getIncidentId(), prev.name(), "RESOLVED", null);

        return ResponseEntity.ok(saved);
    }
}
