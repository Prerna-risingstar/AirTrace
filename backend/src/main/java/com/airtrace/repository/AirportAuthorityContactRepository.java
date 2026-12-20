package com.airtrace.repository;

import com.airtrace.entity.AirportAuthorityContact;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AirportAuthorityContactRepository extends JpaRepository<AirportAuthorityContact, Long> {
    List<AirportAuthorityContact> findByAirportCodeIgnoreCaseOrderByIsPrimaryDescIdAsc(String airportCode);
    List<AirportAuthorityContact> findAllByOrderByAirportCodeAscIsPrimaryDescIdAsc();
}
