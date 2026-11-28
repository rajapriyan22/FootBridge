package com.foodbridge.dto.claim;

import com.foodbridge.enums.ClaimStatus;
import com.foodbridge.enums.DonationStatus;
import java.time.LocalDateTime;

public class ClaimResponse {
    private Long id;
    private Long donationId;
    private String foodName;
    private Double quantity;
    private String unit;
    private LocalDateTime pickupDeadline;
    private String pickupAddress;
    private Long providerOrgId;
    private String providerOrgName;
    private String providerPhone;

    private Long ngoOrgId;
    private String ngoOrgName;

    private ClaimStatus status;
    private DonationStatus donationStatus;
    private LocalDateTime claimedAt;
    private String notes;

    // Associated pickup details if assigned
    private Long pickupAssignmentId;
    private Long assignedCollectorId;
    private String assignedCollectorName;
    private String assignedCollectorPhone;
    private String pickupStatus;

    public ClaimResponse() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getDonationId() { return donationId; }
    public void setDonationId(Long donationId) { this.donationId = donationId; }

    public String getFoodName() { return foodName; }
    public void setFoodName(String foodName) { this.foodName = foodName; }

    public Double getQuantity() { return quantity; }
    public void setQuantity(Double quantity) { this.quantity = quantity; }

    public String getUnit() { return unit; }
    public void setUnit(String unit) { this.unit = unit; }

    public LocalDateTime getPickupDeadline() { return pickupDeadline; }
    public void setPickupDeadline(LocalDateTime pickupDeadline) { this.pickupDeadline = pickupDeadline; }

    public String getPickupAddress() { return pickupAddress; }
    public void setPickupAddress(String pickupAddress) { this.pickupAddress = pickupAddress; }

    public Long getProviderOrgId() { return providerOrgId; }
    public void setProviderOrgId(Long providerOrgId) { this.providerOrgId = providerOrgId; }

    public String getProviderOrgName() { return providerOrgName; }
    public void setProviderOrgName(String providerOrgName) { this.providerOrgName = providerOrgName; }

    public String getProviderPhone() { return providerPhone; }
    public void setProviderPhone(String providerPhone) { this.providerPhone = providerPhone; }

    public Long getNgoOrgId() { return ngoOrgId; }
    public void setNgoOrgId(Long ngoOrgId) { this.ngoOrgId = ngoOrgId; }

    public String getNgoOrgName() { return ngoOrgName; }
    public void setNgoOrgName(String ngoOrgName) { this.ngoOrgName = ngoOrgName; }

    public ClaimStatus getStatus() { return status; }
    public void setStatus(ClaimStatus status) { this.status = status; }

    public DonationStatus getDonationStatus() { return donationStatus; }
    public void setDonationStatus(DonationStatus donationStatus) { this.donationStatus = donationStatus; }

    public LocalDateTime getClaimedAt() { return claimedAt; }
    public void setClaimedAt(LocalDateTime claimedAt) { this.claimedAt = claimedAt; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }

    public Long getPickupAssignmentId() { return pickupAssignmentId; }
    public void setPickupAssignmentId(Long pickupAssignmentId) { this.pickupAssignmentId = pickupAssignmentId; }

    public Long getAssignedCollectorId() { return assignedCollectorId; }
    public void setAssignedCollectorId(Long assignedCollectorId) { this.assignedCollectorId = assignedCollectorId; }

    public String getAssignedCollectorName() { return assignedCollectorName; }
    public void setAssignedCollectorName(String assignedCollectorName) { this.assignedCollectorName = assignedCollectorName; }

    public String getAssignedCollectorPhone() { return assignedCollectorPhone; }
    public void setAssignedCollectorPhone(String assignedCollectorPhone) { this.assignedCollectorPhone = assignedCollectorPhone; }

    public String getPickupStatus() { return pickupStatus; }
    public void setPickupStatus(String pickupStatus) { this.pickupStatus = pickupStatus; }
}
