package com.airtrace.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AuthorityContactRequest {
    @NotNull(message = "Contact ID is required")
    private Long contactId;

    private String baggageId;

    private String passengerPhone;

    @NotBlank(message = "Preferred channel is required")
    private String preferredChannel; // PHONE, EMAIL, BOTH

    @NotBlank(message = "Message is required")
    private String message;
}
