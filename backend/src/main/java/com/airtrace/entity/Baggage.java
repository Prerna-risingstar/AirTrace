package com.airtrace.entity;

import com.airtrace.entity.enums.BaggageStatus;
import com.airtrace.entity.enums.BaggageType;
import com.airtrace.entity.enums.SeverityLevel;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "baggages", indexes = {
    @Index(name = "idx_baggage_id", columnList = "baggageId"),
    @Index(name = "idx_pnr", columnList = "pnr"),
    @Index(name = "idx_status", columnList = "status")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Baggage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String baggageId; // AT-BAG-2026-00891

    @ManyToOne(optional = false)
    @JoinColumn(name = "passenger_id")
    private User passenger;

    @Column(nullable = false)
    private String pnr;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private BaggageType type;

    private Double weight; // in kg

    private Integer priorityScore; // 0-100 score calculated by PriorityEngine

    @Enumerated(EnumType.STRING)
    private SeverityLevel priorityLevel; // LOW, MEDIUM, HIGH, CRITICAL

    @ManyToOne
    @JoinColumn(name = "source_airport_id")
    private Airport sourceAirport;

    @ManyToOne
    @JoinColumn(name = "destination_airport_id")
    private Airport destinationAirport;

    @ManyToOne
    @JoinColumn(name = "current_airport_id")
    private Airport currentAirport;

    @ManyToOne
    @JoinColumn(name = "current_checkpoint_id")
    private Checkpoint currentCheckpoint;

    @ManyToOne
    @JoinColumn(name = "current_flight_id")
    private Flight currentFlight;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private BaggageStatus status;

    private Integer riskScore; // 0-100 normalized risk score

    @Enumerated(EnumType.STRING)
    private SeverityLevel riskSeverity;

    @Column(length = 2000)
    private String expectedRouteJson; // JSON array of expected airport codes / checkpoints e.g. ["DEL", "BOM", "DXB"]

    @Column(length = 2000)
    private String riskReasonsJson; // JSON array of explainable risk reasons

    private String claimBelt;

    @Column(length = 1000)
    private String conditionNotes;

    @Column(length = 100000)
    private String conditionPhotoUrl;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
        if (priorityScore == null) priorityScore = 10;
        if (priorityLevel == null) priorityLevel = SeverityLevel.LOW;
        if (riskScore == null) riskScore = 0;
        if (riskSeverity == null) riskSeverity = SeverityLevel.LOW;
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
