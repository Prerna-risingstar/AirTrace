package com.airtrace.entity;

import com.airtrace.entity.enums.FlightStatus;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "flights")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Flight {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String flightNumber; // e.g. AI302, AI984, 6E214

    @Column(nullable = false)
    private String airline; // Air India, IndiGo

    @ManyToOne(optional = false)
    @JoinColumn(name = "source_airport_id")
    private Airport sourceAirport;

    @ManyToOne(optional = false)
    @JoinColumn(name = "destination_airport_id")
    private Airport destinationAirport;

    @Column(nullable = false)
    private LocalDateTime departureTime;

    @Column(nullable = false)
    private LocalDateTime arrivalTime;

    private String terminal;

    private String gate;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private FlightStatus status;
}
