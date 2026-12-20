package com.airtrace.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "audit_logs")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AuditLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String username;
    private String userRole;

    @Column(nullable = false)
    private String action; // SCANNED, UPDATED, RESOLVED, REGISTERED

    @Column(nullable = false)
    private String entityName; // Baggage, Incident, Flight, User

    private String entityId;

    @Column(nullable = false)
    private LocalDateTime timestamp;

    @Column(length = 2000)
    private String previousValue;

    @Column(length = 2000)
    private String newValue;

    private String clientIp;

    private String hashChain; // Tamper-evident SHA-256 hash linking to previous log

    @PrePersist
    protected void onCreate() {
        if (timestamp == null) timestamp = LocalDateTime.now();
    }
}
