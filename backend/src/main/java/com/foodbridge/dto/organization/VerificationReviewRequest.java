package com.foodbridge.dto.organization;

import com.foodbridge.enums.VerificationStatus;
import jakarta.validation.constraints.NotNull;

public class VerificationReviewRequest {

    @NotNull(message = "Organization ID is required")
    private Long organizationId;

    @NotNull(message = "Verification status is required")
    private VerificationStatus status;

    private String notes;

    public VerificationReviewRequest() {}

    public Long getOrganizationId() { return organizationId; }
    public void setOrganizationId(Long organizationId) { this.organizationId = organizationId; }

    public VerificationStatus getStatus() { return status; }
    public void setStatus(VerificationStatus status) { this.status = status; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
}
