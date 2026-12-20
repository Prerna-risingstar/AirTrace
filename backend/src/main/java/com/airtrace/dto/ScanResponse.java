package com.airtrace.dto;

import com.airtrace.entity.enums.BaggageStatus;
import com.airtrace.entity.enums.SeverityLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class ScanResponse {
    private String eventId;
    private String baggageId;
    private BaggageStatus newStatus;
    private boolean accepted;
    private String message;
    private boolean anomalyDetected;
    private String anomalyType;
    private String anomalyDescription;
    private Integer riskScore;
    private SeverityLevel riskSeverity;
    private List<String> riskReasons;
}
