package com.airtrace.dto;

import lombok.*;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AuthorityInquiryReplyDto {
    private Long id;
    private String senderUsername;
    private String senderRole;
    private String message;
    private LocalDateTime createdAt;
}
