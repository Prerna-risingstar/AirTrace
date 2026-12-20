package com.airtrace.service;

import com.airtrace.entity.AuditLog;
import com.airtrace.repository.AuditLogRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.LocalDateTime;
import java.util.HexFormat;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class AuditService {

    @Autowired
    private AuditLogRepository auditLogRepository;

    @Transactional
    public AuditLog logAction(String username, String role, String action, String entityName, String entityId,
                              String previousValue, String newValue, String clientIp) {

        Optional<AuditLog> latestLog = auditLogRepository.findTopByOrderByIdDesc();
        String previousHash = latestLog.map(AuditLog::getHashChain).orElse("GENESIS_HASH_AIRTRACE");

        LocalDateTime now = LocalDateTime.now();
        String rawDataToHash = String.format("%s|%s|%s|%s|%s|%s|%s|%s|%s",
                previousHash, username, role, action, entityName, entityId, now, previousValue, newValue);

        String currentHash = calculateSha256(rawDataToHash);

        AuditLog log = AuditLog.builder()
                .username(username)
                .userRole(role)
                .action(action)
                .entityName(entityName)
                .entityId(entityId)
                .timestamp(now)
                .previousValue(previousValue)
                .newValue(newValue)
                .clientIp(clientIp != null ? clientIp : "127.0.0.1")
                .hashChain(currentHash)
                .build();

        return auditLogRepository.save(log);
    }

    public Map<String, Object> verifyChain() {
        List<AuditLog> logs = auditLogRepository.findAllByOrderByIdAsc();
        String prevHash = "GENESIS_HASH_AIRTRACE";
        boolean valid = true;
        Long brokenAtId = null;

        for (AuditLog log : logs) {
            String raw = String.format("%s|%s|%s|%s|%s|%s|%s|%s|%s",
                    prevHash,
                    log.getUsername(),
                    log.getUserRole(),
                    log.getAction(),
                    log.getEntityName(),
                    log.getEntityId(),
                    log.getTimestamp(),
                    log.getPreviousValue(),
                    log.getNewValue());
            String expected = calculateSha256(raw);
            if (!expected.equals(log.getHashChain())) {
                valid = false;
                brokenAtId = log.getId();
                break;
            }
            prevHash = log.getHashChain();
        }

        return Map.of(
                "valid", valid,
                "totalEntries", logs.size(),
                "brokenAtId", brokenAtId != null ? brokenAtId : -1,
                "summary", valid
                        ? "All " + logs.size() + " SHA-256 hash links verified intact."
                        : "Hash chain mismatch detected at entry #" + brokenAtId
        );
    }

    private String calculateSha256(String input) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(input.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(hash);
        } catch (NoSuchAlgorithmException e) {
            return String.valueOf(input.hashCode());
        }
    }
}
