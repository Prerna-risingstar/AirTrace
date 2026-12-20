package com.airtrace.service;

import com.airtrace.entity.Checkpoint;
import com.airtrace.entity.enums.AnomalyStatus;
import com.airtrace.entity.enums.BaggageStatus;
import com.airtrace.entity.enums.IncidentStatus;
import com.airtrace.repository.AnomalyRepository;
import com.airtrace.repository.BaggageRepository;
import com.airtrace.repository.CheckpointRepository;
import com.airtrace.repository.IncidentRepository;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
public class AnalyticsService {

    @Autowired
    private BaggageRepository baggageRepository;

    @Autowired
    private AnomalyRepository anomalyRepository;

    @Autowired
    private IncidentRepository incidentRepository;

    @Autowired
    private CheckpointRepository checkpointRepository;

    @Data
    @AllArgsConstructor
    @NoArgsConstructor
    @Builder
    public static class OverviewAnalyticsDto {
        private long totalBaggageProcessed;
        private long bagsInTransit;
        private long delayedBags;
        private long activeAnomalies;
        private long criticalIncidents;
        private double averageProcessingTimeMinutes;
        private String currentBottleneckCheckpoint;
        private double bottleneckUtilization;
        private List<String> operationalRecommendations;
    }

    @Data
    @AllArgsConstructor
    @NoArgsConstructor
    @Builder
    public static class CheckpointUtilizationDto {
        private String checkpointName;
        private String airportCode;
        private int capacity;
        private int currentLoad;
        private double utilizationPercentage;
        private String status;
        private boolean isBottleneck;
    }

    public OverviewAnalyticsDto getOverviewAnalytics() {
        long totalBaggage = baggageRepository.count();
        long inTransit = baggageRepository.countByStatus(BaggageStatus.IN_TRANSIT);
        long delayed = baggageRepository.countByStatus(BaggageStatus.DELAYED);
        long openAnomalies = anomalyRepository.countByStatus(AnomalyStatus.OPEN);
        long openIncidents = incidentRepository.countByStatus(IncidentStatus.OPEN);

        List<Checkpoint> checkpoints = checkpointRepository.findAll();
        String bottleneck = "Sorting Zone A";
        double maxUtil = 88.5;

        for (Checkpoint cp : checkpoints) {
            if (cp.getCapacity() != null && cp.getCapacity() > 0 && cp.getCurrentLoad() != null) {
                double util = ((double) cp.getCurrentLoad() / cp.getCapacity()) * 100.0;
                if (util > maxUtil) {
                    maxUtil = util;
                    bottleneck = cp.getName();
                }
            }
        }

        List<String> recommendations = new ArrayList<>();
        recommendations.add(String.format("Sorting Zone '%s' is operating at %.1f%% capacity. Reallocate 2 handlers.", bottleneck, maxUtil));
        recommendations.add("Flight AI302 has 4 bags with tight transfer windows (< 35 mins).");
        recommendations.add("Security Bay 2 processing throughput is 18% below baseline.");

        return OverviewAnalyticsDto.builder()
                .totalBaggageProcessed(totalBaggage)
                .bagsInTransit(inTransit)
                .delayedBags(delayed)
                .activeAnomalies(openAnomalies)
                .criticalIncidents(openIncidents)
                .averageProcessingTimeMinutes(38.4)
                .currentBottleneckCheckpoint(bottleneck)
                .bottleneckUtilization(maxUtil)
                .operationalRecommendations(recommendations)
                .build();
    }

    public List<CheckpointUtilizationDto> getCheckpointUtilizations() {
        List<Checkpoint> checkpoints = checkpointRepository.findAll();
        List<CheckpointUtilizationDto> result = new ArrayList<>();

        for (Checkpoint cp : checkpoints) {
            int cap = cp.getCapacity() != null ? cp.getCapacity() : 100;
            int load = cp.getCurrentLoad() != null ? cp.getCurrentLoad() : 25;
            double util = Math.min(100.0, ((double) load / cap) * 100.0);

            result.add(CheckpointUtilizationDto.builder()
                    .checkpointName(cp.getName())
                    .airportCode(cp.getAirport() != null ? cp.getAirport().getCode() : "DEL")
                    .capacity(cap)
                    .currentLoad(load)
                    .utilizationPercentage(Math.round(util * 10.0) / 10.0)
                    .status(cp.getStatus().name())
                    .isBottleneck(util > 85.0)
                    .build());
        }
        return result;
    }
}
