package com.airtrace.entity;

import com.airtrace.entity.enums.CheckpointStatus;
import com.airtrace.entity.enums.CheckpointType;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "checkpoints")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Checkpoint {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "airport_id")
    private Airport airport;

    @ManyToOne(optional = false)
    @JoinColumn(name = "terminal_id")
    private Terminal terminal;

    @Column(nullable = false)
    private String name; // Check-in Desk 04, Security Bay 2, Sorting Conveyor A

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private CheckpointType type;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private CheckpointStatus status; // ACTIVE, BUSY, DEGRADED, OFFLINE

    private Integer capacity; // max capacity in bags

    private Integer currentLoad; // current active bags

    private Double processingRate; // bags per minute
}
