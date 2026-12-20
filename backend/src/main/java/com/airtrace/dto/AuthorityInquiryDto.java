package com.airtrace.dto;

import lombok.*;

import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AuthorityInquiryDto {
    private Long id;
    private String ticketNumber;
    private String baggageId;
    private String airportCode;
    private Long contactId;
    private String contactEmployeeName;
    private String contactDesignation;
    private String contactPhoneNumber;
    private String contactEmail;
    private String passengerUsername;
    private String passengerEmail;
    private String passengerPhone;
    private String preferredChannel;
    private String message;
    private String status;
    private LocalDateTime createdAt;
    private List<AuthorityInquiryReplyDto> replies;
}
