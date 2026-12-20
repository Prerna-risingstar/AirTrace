package com.airtrace.dto;

import com.airtrace.entity.enums.IncidentStatus;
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
public class IncidentDto {
    private Long id;
    private String incidentId;
    private AnomalyDto anomaly;
    private String title;
    private SeverityLevel severity;
    private String assignedToUsername;
    private IncidentStatus status;
    private LocalDateTime createdAt;
    private LocalDateTime acknowledgedAt;
    private LocalDateTime resolvedAt;
    private String notes;
}
