package com.airtrace.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "compensation_claims")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CompensationClaim {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String claimNumber;

    @Column(nullable = false)
    private String baggageId;

    @Column(nullable = false)
    private String passengerUsername;

    @Column(nullable = false)
    private String category; // ESSENTIALS, CLOTHING, TRANSPORT, DAMAGE

    @Column(nullable = false)
    private Double amount;

    @Builder.Default
    private String currency = "USD";

    @Column(nullable = false, length = 1000)
    private String description;

    @Builder.Default
    private String status = "SUBMITTED"; // SUBMITTED, APPROVED, PAID, REJECTED

    private String reviewerNotes;

    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();
}
