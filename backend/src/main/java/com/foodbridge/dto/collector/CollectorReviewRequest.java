package com.foodbridge.dto.collector;

import com.foodbridge.enums.CollectorStatus;
import jakarta.validation.constraints.NotNull;

public class CollectorReviewRequest {

    @NotNull(message = "Collector profile ID is required")
    private Long collectorProfileId;

    @NotNull(message = "Status is required")
    private CollectorStatus status;

    private String notes;

    public CollectorReviewRequest() {}

    public Long getCollectorProfileId() { return collectorProfileId; }
    public void setCollectorProfileId(Long collectorProfileId) { this.collectorProfileId = collectorProfileId; }

    public CollectorStatus getStatus() { return status; }
    public void setStatus(CollectorStatus status) { this.status = status; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
}
