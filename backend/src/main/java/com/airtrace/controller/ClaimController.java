package com.airtrace.controller;

import com.airtrace.entity.CompensationClaim;
import com.airtrace.exception.ResourceNotFoundException;
import com.airtrace.repository.CompensationClaimRepository;
import com.airtrace.service.AuditService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/claims")
public class ClaimController {

    @Autowired
    private CompensationClaimRepository claimRepository;

    @Autowired
    private AuditService auditService;

    @PostMapping
    public ResponseEntity<CompensationClaim> submitClaim(@RequestBody Map<String, Object> body) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String username = auth.getName();
        String role = auth.getAuthorities().stream().findFirst().map(Object::toString).orElse("ROLE_PASSENGER");

        String claimNumber = "CLM-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase();
        CompensationClaim claim = CompensationClaim.builder()
                .claimNumber(claimNumber)
                .baggageId(String.valueOf(body.getOrDefault("baggageId", "")).trim())
                .passengerUsername(username)
                .category(String.valueOf(body.getOrDefault("category", "ESSENTIALS")).toUpperCase())
                .amount(Double.parseDouble(String.valueOf(body.getOrDefault("amount", "50"))))
                .currency(String.valueOf(body.getOrDefault("currency", "USD")).toUpperCase())
                .description(String.valueOf(body.getOrDefault("description", "")).trim())
                .status("SUBMITTED")
                .build();

        CompensationClaim saved = claimRepository.save(claim);
        auditService.logAction(username, role, "SUBMIT_CLAIM", "CompensationClaim", claimNumber, saved.getBaggageId(), saved.getAmount() + " " + saved.getCurrency(), null);
        return ResponseEntity.ok(saved);
    }

    @GetMapping
    public ResponseEntity<List<CompensationClaim>> getClaims() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        boolean isStaff = auth.getAuthorities().stream().anyMatch(a ->
                a.getAuthority().equals("ROLE_STAFF")
                        || a.getAuthority().equals("ROLE_OPERATIONS_MANAGER")
                        || a.getAuthority().equals("ROLE_ADMIN"));
        return ResponseEntity.ok(
                isStaff
                        ? claimRepository.findAllByOrderByCreatedAtDesc()
                        : claimRepository.findByPassengerUsernameOrderByCreatedAtDesc(auth.getName())
        );
    }

    @PutMapping("/{id}/status")
    @PreAuthorize("hasAnyAuthority('ROLE_STAFF', 'ROLE_OPERATIONS_MANAGER', 'ROLE_ADMIN')")
    public ResponseEntity<CompensationClaim> updateClaimStatus(
            @PathVariable("id") Long id,
            @RequestParam("status") String status,
            @RequestParam(value = "notes", required = false) String notes) {
        CompensationClaim claim = claimRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Claim not found: " + id));
        String prev = claim.getStatus();
        claim.setStatus(status.toUpperCase());
        if (notes != null && !notes.isBlank()) {
            claim.setReviewerNotes(notes.trim());
        }
        CompensationClaim saved = claimRepository.save(claim);
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String role = auth.getAuthorities().stream().findFirst().map(Object::toString).orElse("ROLE_STAFF");
        auditService.logAction(auth.getName(), role, "UPDATE_CLAIM_STATUS", "CompensationClaim", saved.getClaimNumber(), prev, saved.getStatus(), null);
        return ResponseEntity.ok(saved);
    }
}
