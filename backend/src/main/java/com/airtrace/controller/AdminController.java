package com.airtrace.controller;

import com.airtrace.dto.UserDto;
import com.airtrace.entity.User;
import com.airtrace.entity.enums.Role;
import com.airtrace.exception.ResourceNotFoundException;
import com.airtrace.repository.UserRepository;
import com.airtrace.service.AuditService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasAuthority('ROLE_ADMIN')")
public class AdminController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private AuditService auditService;

    @GetMapping("/users")
    public ResponseEntity<List<UserDto>> getAllUsers() {
        List<UserDto> users = userRepository.findAll().stream()
                .map(this::toDto)
                .collect(Collectors.toList());
        return ResponseEntity.ok(users);
    }

    @PutMapping("/users/{id}/role")
    public ResponseEntity<UserDto> updateUserRole(@PathVariable("id") Long id, @RequestParam("role") Role role) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + id));
        String prev = user.getRole().name();
        user.setRole(role);
        User saved = userRepository.save(user);
        String admin = SecurityContextHolder.getContext().getAuthentication().getName();
        auditService.logAction(admin, "ROLE_ADMIN", "UPDATE_USER_ROLE", "User", saved.getUsername(), prev, role.name(), null);
        return ResponseEntity.ok(toDto(saved));
    }

    @PutMapping("/users/{id}/status")
    public ResponseEntity<UserDto> updateUserStatus(@PathVariable("id") Long id, @RequestParam("enabled") boolean enabled) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + id));
        Boolean prev = user.getEnabled();
        user.setEnabled(enabled);
        User saved = userRepository.save(user);
        String admin = SecurityContextHolder.getContext().getAuthentication().getName();
        auditService.logAction(admin, "ROLE_ADMIN", "UPDATE_USER_STATUS", "User", saved.getUsername(), String.valueOf(prev), String.valueOf(enabled), null);
        return ResponseEntity.ok(toDto(saved));
    }

    private UserDto toDto(User u) {
        return UserDto.builder()
                .id(u.getId())
                .username(u.getUsername())
                .email(u.getEmail())
                .fullName(u.getFullName())
                .role(u.getRole().name())
                .enabled(u.getEnabled() != null ? u.getEnabled() : true)
                .createdAt(u.getCreatedAt())
                .build();
    }
}
