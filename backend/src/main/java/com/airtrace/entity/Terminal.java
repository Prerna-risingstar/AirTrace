package com.airtrace.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "terminals")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Terminal {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "airport_id")
    private Airport airport;

    @Column(nullable = false)
    private String name; // Terminal 3

    @Column(nullable = false)
    private String code; // T3
}
