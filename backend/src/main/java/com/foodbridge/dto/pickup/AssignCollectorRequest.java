package com.foodbridge.dto.pickup;

import jakarta.validation.constraints.NotNull;

public class AssignCollectorRequest {

    @NotNull(message = "Claim ID is required")
    private Long claimId;

    @NotNull(message = "Collector ID is required")
    private Long collectorUserId;

    private String notes;

    public AssignCollectorRequest() {}

    public Long getClaimId() { return claimId; }
    public void setClaimId(Long claimId) { this.claimId = claimId; }

    public Long getCollectorUserId() { return collectorUserId; }
    public void setCollectorUserId(Long collectorUserId) { this.collectorUserId = collectorUserId; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
}
