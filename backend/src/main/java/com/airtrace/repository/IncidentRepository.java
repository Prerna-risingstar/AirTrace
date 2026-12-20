package com.airtrace.repository;

import com.airtrace.entity.Incident;
import com.airtrace.entity.enums.IncidentStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface IncidentRepository extends JpaRepository<Incident, Long> {
    Optional<Incident> findByIncidentId(String incidentId);
    List<Incident> findByStatus(IncidentStatus status);
    Long countByStatus(IncidentStatus status);
}
