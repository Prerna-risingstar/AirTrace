package com.airtrace.repository;

import com.airtrace.entity.Anomaly;
import com.airtrace.entity.enums.AnomalyStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface AnomalyRepository extends JpaRepository<Anomaly, Long> {
    Optional<Anomaly> findByAnomalyId(String anomalyId);
    List<Anomaly> findByStatus(AnomalyStatus status);
    List<Anomaly> findByBaggageBaggageId(String baggageId);
    Long countByStatus(AnomalyStatus status);
}
