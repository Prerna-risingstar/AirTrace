package com.airtrace.service;

import com.airtrace.entity.Baggage;
import com.airtrace.entity.Flight;
import com.airtrace.entity.enums.BaggageType;
import com.airtrace.entity.enums.SeverityLevel;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.LocalDateTime;

@Service
public class PriorityEngineService {

    public void updatePriority(Baggage baggage) {
        int score = 10; // baseline

        // Baggage type modifier
        if (baggage.getType() == BaggageType.PRIORITY) {
            score += 30;
        } else if (baggage.getType() == BaggageType.SPECIAL_ASSISTANCE || baggage.getType() == BaggageType.FRAGILE) {
            score += 20;
        } else if (baggage.getType() == BaggageType.OVERSIZED) {
            score += 15;
        }

        // Flight departure urgency modifier
        Flight flight = baggage.getCurrentFlight();
        if (flight != null && flight.getDepartureTime() != null) {
            long minutesUntilDeparture = Duration.between(LocalDateTime.now(), flight.getDepartureTime()).toMinutes();
            if (minutesUntilDeparture > 0 && minutesUntilDeparture <= 30) {
                score += 50;
            } else if (minutesUntilDeparture > 30 && minutesUntilDeparture <= 60) {
                score += 30;
            } else if (minutesUntilDeparture > 60 && minutesUntilDeparture <= 120) {
                score += 15;
            }
        }

        // Risk score modifier
        if (baggage.getRiskScore() != null) {
            score += (int) (baggage.getRiskScore() * 0.3);
        }

        int normalized = Math.min(100, score);
        baggage.setPriorityScore(normalized);

        if (normalized >= 75) {
            baggage.setPriorityLevel(SeverityLevel.CRITICAL);
        } else if (normalized >= 50) {
            baggage.setPriorityLevel(SeverityLevel.HIGH);
        } else if (normalized >= 30) {
            baggage.setPriorityLevel(SeverityLevel.MEDIUM);
        } else {
            baggage.setPriorityLevel(SeverityLevel.LOW);
        }
    }
}
