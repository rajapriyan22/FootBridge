package com.foodbridge.dto.claim;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public class CreateClaimRequest {

    @NotNull(message = "Donation ID is required")
    private Long donationId;

    @Positive(message = "Claim quantity must be greater than 0")
    private Double quantity; // For MVP, claims full donation quantity

    private String notes;

    public CreateClaimRequest() {}

    public Long getDonationId() { return donationId; }
    public void setDonationId(Long donationId) { this.donationId = donationId; }

    public Double getQuantity() { return quantity; }
    public void setQuantity(Double quantity) { this.quantity = quantity; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
}
