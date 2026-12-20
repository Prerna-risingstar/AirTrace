package com.airtrace.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CreateAuthorityContactRequest {
    @NotBlank(message = "Airport code is required")
    private String airportCode;

    @NotBlank(message = "Employee name is required")
    private String employeeName;

    @NotBlank(message = "Designation is required")
    private String designation;

    @NotBlank(message = "Department is required")
    private String department;

    @NotBlank(message = "Phone number is required")
    private String phoneNumber;

    @NotBlank(message = "Email is required")
    @Email(message = "Valid email is required")
    private String email;

    private String deskLocation;
    private String availability;
    private Boolean isPrimary = false;
}
