package com.airtrace.entity;

import com.airtrace.entity.enums.EventType;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "baggage_events", indexes = {
    @Index(name = "idx_event_baggage", columnList = "baggage_id"),
    @Index(name = "idx_event_timestamp", columnList = "timestamp")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BaggageEvent {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String eventId; // EVT-2026-98124

    @ManyToOne(optional = false)
    @JoinColumn(name = "baggage_id")
    private Baggage baggage;

    @ManyToOne(optional = false)
    @JoinColumn(name = "airport_id")
    private Airport airport;

    @ManyToOne
    @JoinColumn(name = "terminal_id")
    private Terminal terminal;

    @ManyToOne
    @JoinColumn(name = "checkpoint_id")
    private Checkpoint checkpoint;

    @ManyToOne
    @JoinColumn(name = "flight_id")
    private Flight flight;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private EventType eventType;

    @Column(nullable = false)
    private LocalDateTime timestamp;

    @ManyToOne
    @JoinColumn(name = "staff_user_id")
    private User staffUser;

    private String deviceId;

    @Column(length = 2000)
    private String metadata;
}
