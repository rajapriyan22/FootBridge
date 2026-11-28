package com.foodbridge.dto.pickup;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public class ConfirmDeliveryRequest {

    @NotNull(message = "Pickup assignment ID is required")
    private Long pickupAssignmentId;

    @Positive(message = "Delivered quantity must be greater than 0")
    private Double quantityDelivered;

    private String conditionNotes;

    public ConfirmDeliveryRequest() {}

    public Long getPickupAssignmentId() { return pickupAssignmentId; }
    public void setPickupAssignmentId(Long pickupAssignmentId) { this.pickupAssignmentId = pickupAssignmentId; }

    public Double getQuantityDelivered() { return quantityDelivered; }
    public void setQuantityDelivered(Double quantityDelivered) { this.quantityDelivered = quantityDelivered; }

    public String getConditionNotes() { return conditionNotes; }
    public void setConditionNotes(String conditionNotes) { this.conditionNotes = conditionNotes; }
}
