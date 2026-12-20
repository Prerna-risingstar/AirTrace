package com.airtrace.repository;

import com.airtrace.entity.CompensationClaim;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CompensationClaimRepository extends JpaRepository<CompensationClaim, Long> {
    List<CompensationClaim> findByPassengerUsernameOrderByCreatedAtDesc(String passengerUsername);
    List<CompensationClaim> findAllByOrderByCreatedAtDesc();
}
