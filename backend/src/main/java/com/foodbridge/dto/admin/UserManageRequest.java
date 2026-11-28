package com.foodbridge.dto.admin;

import jakarta.validation.constraints.NotNull;

public class UserManageRequest {

    @NotNull(message = "User ID is required")
    private Long userId;

    private boolean active;

    private String reason;

    public UserManageRequest() {}

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }

    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }
}
