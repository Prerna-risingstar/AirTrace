package com.airtrace.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "authority_inquiry_replies")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AuthorityInquiryReply {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "inquiry_id", nullable = false)
    private AuthorityInquiry inquiry;

    @Column(nullable = false)
    private String senderUsername;

    @Column(nullable = false)
    private String senderRole;

    @Column(nullable = false, length = 1000)
    private String message;

    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();
}
