package com.airtrace.repository;

import com.airtrace.entity.BaggageEvent;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface BaggageEventRepository extends JpaRepository<BaggageEvent, Long> {
    List<BaggageEvent> findByBaggageIdOrderByTimestampAsc(Long baggageId);
    List<BaggageEvent> findByBaggageBaggageIdOrderByTimestampAsc(String baggageId);
    Optional<BaggageEvent> findTopByBaggageIdOrderByTimestampDesc(Long baggageId);
}
