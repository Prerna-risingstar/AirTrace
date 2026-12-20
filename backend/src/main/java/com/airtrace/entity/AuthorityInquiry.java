package com.airtrace.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "authority_inquiries")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AuthorityInquiry {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String ticketNumber;

    private String baggageId;

    @Column(nullable = false, length = 10)
    private String airportCode;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "contact_id", nullable = false)
    private AirportAuthorityContact contact;

    @Column(nullable = false)
    private String passengerUsername;

    private String passengerEmail;

    private String passengerPhone;

    @Column(nullable = false)
    private String preferredChannel; // PHONE, EMAIL, BOTH

    @Column(nullable = false, length = 1000)
    private String message;

    @Builder.Default
    private String status = "SUBMITTED";

    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();
}
