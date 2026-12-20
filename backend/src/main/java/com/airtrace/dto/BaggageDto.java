package com.airtrace.dto;

import com.airtrace.entity.enums.BaggageStatus;
import com.airtrace.entity.enums.BaggageType;
import com.airtrace.entity.enums.SeverityLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class BaggageDto {
    private Long id;
    private String baggageId;
    private Long passengerId;
    private String passengerName;
    private String pnr;
    private BaggageType type;
    private Double weight;
    private Integer priorityScore;
    private SeverityLevel priorityLevel;
    private String sourceAirportCode;
    private String destinationAirportCode;
    private String currentAirportCode;
    private String currentCheckpointName;
    private String currentFlightNumber;
    private BaggageStatus status;
    private Integer riskScore;
    private SeverityLevel riskSeverity;
    private List<String> expectedRoute;
    private List<String> riskReasons;
    private String claimBelt;
    private String conditionNotes;
    private String conditionPhotoUrl;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
