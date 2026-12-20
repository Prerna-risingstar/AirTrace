package com.airtrace.repository;

import com.airtrace.entity.AuthorityInquiryReply;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AuthorityInquiryReplyRepository extends JpaRepository<AuthorityInquiryReply, Long> {
    List<AuthorityInquiryReply> findByInquiryIdOrderByCreatedAtAsc(Long inquiryId);
}
