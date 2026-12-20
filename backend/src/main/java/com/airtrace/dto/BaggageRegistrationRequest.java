package com.airtrace.dto;

import com.airtrace.entity.enums.BaggageType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.util.List;

@Data
public class BaggageRegistrationRequest {
    @NotBlank
    private String pnr;

    @NotNull
    private BaggageType type;

    private Double weight;

    @NotBlank
    private String sourceAirportCode;

    @NotBlank
    private String destinationAirportCode;

    private String flightNumber;

    private List<String> expectedRoute; // e.g. ["DEL", "BOM", "DXB"]
}
