package com.foodbridge.dto.auth;

import com.foodbridge.enums.CollectorStatus;
import com.foodbridge.enums.RoleName;
import com.foodbridge.enums.VerificationStatus;

public class JwtResponse {
    private String token;
    private String type = "Bearer";
    private Long userId;
    private String email;
    private String fullName;
    private RoleName role;
    private Long organizationId;
    private String organizationName;
    private VerificationStatus verificationStatus;
    private CollectorStatus collectorStatus;

    public JwtResponse() {}

    public JwtResponse(String token, Long userId, String email, String fullName, RoleName role) {
        this.token = token;
        this.userId = userId;
        this.email = email;
        this.fullName = fullName;
        this.role = role;
    }

    public String getToken() { return token; }
    public void setToken(String token) { this.token = token; }

    public String getType() { return type; }
    public void setType(String type) { this.type = type; }

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }

    public RoleName getRole() { return role; }
    public void setRole(RoleName role) { this.role = role; }

    public Long getOrganizationId() { return organizationId; }
    public void setOrganizationId(Long organizationId) { this.organizationId = organizationId; }

    public String getOrganizationName() { return organizationName; }
    public void setOrganizationName(String organizationName) { this.organizationName = organizationName; }

    public VerificationStatus getVerificationStatus() { return verificationStatus; }
    public void setVerificationStatus(VerificationStatus verificationStatus) { this.verificationStatus = verificationStatus; }

    public CollectorStatus getCollectorStatus() { return collectorStatus; }
    public void setCollectorStatus(CollectorStatus collectorStatus) { this.collectorStatus = collectorStatus; }
}
