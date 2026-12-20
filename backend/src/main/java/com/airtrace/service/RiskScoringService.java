package com.airtrace.service;

import com.airtrace.entity.Anomaly;
import com.airtrace.entity.enums.AnomalyType;
import com.airtrace.entity.enums.SeverityLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class RiskScoringService {

    @Data
    @AllArgsConstructor
    @NoArgsConstructor
    @Builder
    public static class RiskEvaluation {
        private int totalScore;
        private SeverityLevel severity;
        private List<String> reasons;
    }

    public RiskEvaluation calculateRisk(List<Anomaly> activeAnomalies) {
        int rawScore = 0;
        List<String> reasons = new ArrayList<>();

        if (activeAnomalies == null || activeAnomalies.isEmpty()) {
            return new RiskEvaluation(0, SeverityLevel.LOW, List.of("Normal operations - No anomalies detected"));
        }

        for (Anomaly anomaly : activeAnomalies) {
            AnomalyType type = anomaly.getType();
            switch (type) {
                case WRONG_AIRPORT -> {
                    rawScore += 50;
                    reasons.add("Wrong airport detected (+50)");
                }
                case WRONG_FLIGHT -> {
                    rawScore += 50;
                    reasons.add("Wrong flight scan (+50)");
                }
                case MISSING_CHECKPOINT -> {
                    rawScore += 25;
                    reasons.add("Missing checkpoint step (+25)");
                }
                case DUPLICATE_SCAN -> {
                    rawScore += 10;
                    reasons.add("Duplicate checkpoint scan (+10)");
                }
                case INVALID_STATE_TRANSITION -> {
                    rawScore += 30;
                    reasons.add("Invalid state sequence transition (+30)");
                }
                case ACTIVITY_GAP -> {
                    rawScore += 15;
                    reasons.add("Activity gap timeout (+15)");
                }
                case BAG_DELAY -> {
                    rawScore += 20;
                    reasons.add("Excessive baggage delay (+20)");
                }
                case MISSED_CONNECTION_RISK -> {
                    rawScore += 60;
                    reasons.add("High probability of missed flight connection (+60)");
                }
                case FLIGHT_CANCELLATION_IMPACT -> {
                    rawScore += 40;
                    reasons.add("Impacted by flight cancellation (+40)");
                }
                case CHECKPOINT_OVERLOAD -> {
                    rawScore += 20;
                    reasons.add("Processed at overloaded checkpoint (+20)");
                }
                case ROUTE_DEVIATION -> {
                    rawScore += 35;
                    reasons.add("Route deviation from expected travel plan (+35)");
                }
                case BAGGAGE_STUCK -> {
                    rawScore += 25;
                    reasons.add("Baggage stuck at current conveyor (+25)");
                }
            }
        }

        int normalizedScore = Math.min(100, Math.max(0, rawScore));
        SeverityLevel severity;
        if (normalizedScore <= 20) {
            severity = SeverityLevel.LOW;
        } else if (normalizedScore <= 50) {
            severity = SeverityLevel.MEDIUM;
        } else if (normalizedScore <= 80) {
            severity = SeverityLevel.HIGH;
        } else {
            severity = SeverityLevel.CRITICAL;
        }

        return new RiskEvaluation(normalizedScore, severity, reasons);
    }
}
