package com.airtrace.repository;

import com.airtrace.entity.Baggage;
import com.airtrace.entity.enums.BaggageStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface BaggageRepository extends JpaRepository<Baggage, Long> {
    Optional<Baggage> findByBaggageId(String baggageId);
    List<Baggage> findByPassengerId(Long passengerId);
    List<Baggage> findByPnr(String pnr);
    
    Page<Baggage> findByStatus(BaggageStatus status, Pageable pageable);

    @Query("SELECT b FROM Baggage b WHERE " +
           "(:airportCode IS NULL OR b.currentAirport.code = :airportCode) AND " +
           "(:flightNumber IS NULL OR b.currentFlight.flightNumber = :flightNumber) AND " +
           "(:status IS NULL OR b.status = :status) AND " +
           "(:minRisk IS NULL OR b.riskScore >= :minRisk)")
    List<Baggage> filterBaggage(@Param("airportCode") String airportCode,
                                @Param("flightNumber") String flightNumber,
                                @Param("status") BaggageStatus status,
                                @Param("minRisk") Integer minRisk);

    Long countByStatus(BaggageStatus status);
}
