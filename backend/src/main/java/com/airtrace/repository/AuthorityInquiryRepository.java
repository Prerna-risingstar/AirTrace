package com.airtrace.repository;

import com.airtrace.entity.AuthorityInquiry;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AuthorityInquiryRepository extends JpaRepository<AuthorityInquiry, Long> {
    List<AuthorityInquiry> findByPassengerUsernameOrderByCreatedAtDesc(String passengerUsername);
    List<AuthorityInquiry> findAllByOrderByCreatedAtDesc();
}
