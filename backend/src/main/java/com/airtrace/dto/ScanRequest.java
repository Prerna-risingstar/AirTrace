package com.airtrace.dto;

import com.airtrace.entity.enums.EventType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class ScanRequest {
    @NotBlank
    private String baggageId;

    @NotBlank
    private String airportCode;

    private String terminalCode;

    private Long checkpointId;

    private String checkpointName;

    private String flightNumber;

    @NotNull
    private EventType eventType;

    private String deviceId;

    private String metadata;
}
