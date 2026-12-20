package com.airtrace.controller;

import com.airtrace.dto.*;
import com.airtrace.service.AirportAuthorityService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/airport-authorities")
public class AirportAuthorityController {

    @Autowired
    private AirportAuthorityService authorityService;

    @GetMapping
    public ResponseEntity<List<AirportAuthorityContactDto>> getContacts(
            @RequestParam(value = "airportCode", required = false) String airportCode) {
        return ResponseEntity.ok(authorityService.getContacts(airportCode));
    }

    @GetMapping("/by-baggage/{baggageId}")
    public ResponseEntity<List<AirportAuthorityContactDto>> getContactsByBaggage(
            @PathVariable("baggageId") String baggageId) {
        return ResponseEntity.ok(authorityService.getContactsForBaggage(baggageId));
    }

    @PostMapping
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<AirportAuthorityContactDto> createContact(
            @Valid @RequestBody CreateAuthorityContactRequest request) {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        return ResponseEntity.ok(authorityService.createContact(request, username));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<Void> deleteContact(@PathVariable("id") Long id) {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        authorityService.deleteContact(id, username);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/contact")
    public ResponseEntity<AuthorityInquiryDto> submitInquiry(
            @Valid @RequestBody AuthorityContactRequest request) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String role = auth.getAuthorities().stream().findFirst().map(Object::toString).orElse("ROLE_PASSENGER");
        return ResponseEntity.ok(authorityService.submitInquiry(request, auth.getName(), role));
    }

    @GetMapping("/inquiries")
    public ResponseEntity<List<AuthorityInquiryDto>> getInquiries() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        boolean canViewAll = auth.getAuthorities().stream().anyMatch(a ->
                a.getAuthority().equals("ROLE_STAFF")
                        || a.getAuthority().equals("ROLE_OPERATIONS_MANAGER")
                        || a.getAuthority().equals("ROLE_ADMIN"));
        return ResponseEntity.ok(authorityService.getInquiries(auth.getName(), canViewAll));
    }

    @PutMapping("/inquiries/{id}/status")
    @PreAuthorize("hasAnyAuthority('ROLE_STAFF', 'ROLE_OPERATIONS_MANAGER', 'ROLE_ADMIN')")
    public ResponseEntity<AuthorityInquiryDto> updateInquiryStatus(
            @PathVariable("id") Long id,
            @RequestParam("status") String status) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String role = auth.getAuthorities().stream().findFirst().map(Object::toString).orElse("ROLE_STAFF");
        return ResponseEntity.ok(authorityService.updateInquiryStatus(id, status, auth.getName(), role));
    }

    @PostMapping("/inquiries/{id}/reply")
    public ResponseEntity<AuthorityInquiryDto> replyToInquiry(
            @PathVariable("id") Long id,
            @RequestBody java.util.Map<String, String> body) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String role = auth.getAuthorities().stream().findFirst().map(Object::toString).orElse("ROLE_PASSENGER");
        String message = body.getOrDefault("message", "");
        return ResponseEntity.ok(authorityService.addReply(id, message, auth.getName(), role));
    }
}
