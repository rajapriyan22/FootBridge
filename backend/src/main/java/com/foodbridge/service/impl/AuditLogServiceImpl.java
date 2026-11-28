package com.foodbridge.service.impl;

import com.foodbridge.entity.AuditLog;
import com.foodbridge.repository.AuditLogRepository;
import com.foodbridge.service.AuditLogService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
public class AuditLogServiceImpl implements AuditLogService {

    private final AuditLogRepository auditLogRepository;

    public AuditLogServiceImpl(AuditLogRepository auditLogRepository) {
        this.auditLogRepository = auditLogRepository;
    }

    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void log(String actorEmail, String actorRole, String action, String entityName, Long entityId, String details) {
        AuditLog auditLog = new AuditLog(actorEmail, actorRole, action, entityName, entityId, details);
        auditLogRepository.save(auditLog);
    }

    @Override
    @Transactional(readOnly = true)
    public List<AuditLog> getRecentLogs() {
        return auditLogRepository.findTop50ByOrderByTimestampDesc();
    }
}
