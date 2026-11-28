package com.foodbridge.service;

import com.foodbridge.entity.AuditLog;
import java.util.List;

public interface AuditLogService {
    void log(String actorEmail, String actorRole, String action, String entityName, Long entityId, String details);
    List<AuditLog> getRecentLogs();
}
