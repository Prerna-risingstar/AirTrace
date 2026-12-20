package com.airtrace.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "airport_authority_contacts")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AirportAuthorityContact {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "airport_id", nullable = false)
    private Airport airport;

    @Column(nullable = false)
    private String employeeName;

    @Column(nullable = false)
    private String designation;

    @Column(nullable = false)
    private String department;

    @Column(nullable = false)
    private String phoneNumber;

    @Column(nullable = false)
    private String email;

    private String deskLocation;

    private String availability;

    @Builder.Default
    private Boolean isPrimary = false;
}
