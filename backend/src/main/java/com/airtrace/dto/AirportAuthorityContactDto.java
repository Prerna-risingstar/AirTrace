package com.airtrace.dto;

import lombok.*;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AirportAuthorityContactDto {
    private Long id;
    private String airportCode;
    private String airportName;
    private String city;
    private String country;
    private String employeeName;
    private String designation;
    private String department;
    private String phoneNumber;
    private String email;
    private String deskLocation;
    private String availability;
    private Boolean isPrimary;
}
