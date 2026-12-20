package com.airtrace.dto;

import com.airtrace.entity.enums.AnomalyStatus;
import com.airtrace.entity.enums.AnomalyType;
import com.airtrace.entity.enums.SeverityLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class AnomalyDto {
    private Long id;
    private String anomalyId;
    private String baggageId;
    private String flightNumber;
    private String airportCode;
    private AnomalyType type;
    private String description;
    private String expectedValue;
    private String actualValue;
    private Integer riskScore;
    private SeverityLevel severity;
    private AnomalyStatus status;
    private LocalDateTime detectedAt;
    private LocalDateTime resolvedAt;
    private String resolvedByUsername;
    private String investigationNotes;
}
