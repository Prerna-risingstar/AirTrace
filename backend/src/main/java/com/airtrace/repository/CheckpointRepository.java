package com.airtrace.repository;

import com.airtrace.entity.Checkpoint;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CheckpointRepository extends JpaRepository<Checkpoint, Long> {
    List<Checkpoint> findByAirportId(Long airportId);
    List<Checkpoint> findByAirportCode(String airportCode);
}
