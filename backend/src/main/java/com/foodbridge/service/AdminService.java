package com.foodbridge.service;

import com.foodbridge.dto.admin.AdminDashboardStatsDto;
import com.foodbridge.dto.admin.UserManageRequest;
import com.foodbridge.dto.auth.UserSummaryDto;
import com.foodbridge.entity.AuditLog;

import java.util.List;

public interface AdminService {
    AdminDashboardStatsDto getDashboardStats();
    List<UserSummaryDto> getAllUsers();
    UserSummaryDto updateUserStatus(UserManageRequest request);
    List<AuditLog> getAuditLogs();
}
