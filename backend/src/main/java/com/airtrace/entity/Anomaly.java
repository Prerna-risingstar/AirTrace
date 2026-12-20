package com.airtrace.entity;

import com.airtrace.entity.enums.AnomalyStatus;
import com.airtrace.entity.enums.AnomalyType;
import com.airtrace.entity.enums.SeverityLevel;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "anomalies", indexes = {
    @Index(name = "idx_anomaly_status", columnList = "status"),
    @Index(name = "idx_anomaly_baggage", columnList = "baggage_id")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Anomaly {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String anomalyId; // ANO-2026-00412

    @ManyToOne
    @JoinColumn(name = "baggage_id")
    private Baggage baggage;

    @ManyToOne
    @JoinColumn(name = "flight_id")
    private Flight flight;

    @ManyToOne
    @JoinColumn(name = "airport_id")
    private Airport airport;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private AnomalyType type;

    @Column(nullable = false, length = 1000)
    private String description;

    private String expectedValue;
    private String actualValue;

    private Integer riskScore;

    @Enumerated(EnumType.STRING)
    private SeverityLevel severity;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private AnomalyStatus status;

    private LocalDateTime detectedAt;
    private LocalDateTime resolvedAt;

    @ManyToOne
    @JoinColumn(name = "resolved_by_user_id")
    private User resolvedBy;

    @Column(length = 2000)
    private String investigationNotes;

    @PrePersist
    protected void onCreate() {
        if (detectedAt == null) detectedAt = LocalDateTime.now();
        if (status == null) status = AnomalyStatus.OPEN;
    }
}
