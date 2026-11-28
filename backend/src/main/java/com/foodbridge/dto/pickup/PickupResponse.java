package com.foodbridge.dto.pickup;

import com.foodbridge.enums.PickupStatus;
import java.time.LocalDateTime;

public class PickupResponse {
    private Long id;
    private Long claimId;
    private Long donationId;
    private String foodName;
    private Double quantity;
    private String unit;
    private LocalDateTime pickupDeadline;

    // Provider details
    private Long providerOrgId;
    private String providerOrgName;
    private String providerPhone;
    private String pickupAddress;
    private Double pickupLatitude;
    private Double pickupLongitude;

    // Recipient NGO details
    private Long ngoOrgId;
    private String ngoOrgName;
    private String ngoAddress;
    private String ngoContactPhone;

    // Collector details
    private Long collectorUserId;
    private String collectorName;
    private String collectorPhone;
    private String collectorPhoto;
    private String collectorDesignation;

    // OTP (only returned to authorized actors: assigned collector and provider)
    private String otpCode;
    private LocalDateTime otpExpiresAt;

    private PickupStatus status;
    private LocalDateTime assignedAt;
    private LocalDateTime acceptedAt;
    private LocalDateTime collectedAt;
    private LocalDateTime deliveredAt;
    private String failureReason;
    private String notes;

    public PickupResponse() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getClaimId() { return claimId; }
    public void setClaimId(Long claimId) { this.claimId = claimId; }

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

    public Long getProviderOrgId() { return providerOrgId; }
    public void setProviderOrgId(Long providerOrgId) { this.providerOrgId = providerOrgId; }

    public String getProviderOrgName() { return providerOrgName; }
    public void setProviderOrgName(String providerOrgName) { this.providerOrgName = providerOrgName; }

    public String getProviderPhone() { return providerPhone; }
    public void setProviderPhone(String providerPhone) { this.providerPhone = providerPhone; }

    public String getPickupAddress() { return pickupAddress; }
    public void setPickupAddress(String pickupAddress) { this.pickupAddress = pickupAddress; }

    public Double getPickupLatitude() { return pickupLatitude; }
    public void setLatitude(Double pickupLatitude) { this.pickupLatitude = pickupLatitude; }

    public Double getPickupLongitude() { return pickupLongitude; }
    public void setLongitude(Double pickupLongitude) { this.pickupLongitude = pickupLongitude; }

    public Long getNgoOrgId() { return ngoOrgId; }
    public void setNgoOrgId(Long ngoOrgId) { this.ngoOrgId = ngoOrgId; }

    public String getNgoOrgName() { return ngoOrgName; }
    public void setNgoOrgName(String ngoOrgName) { this.ngoOrgName = ngoOrgName; }

    public String getNgoAddress() { return ngoAddress; }
    public void setNgoAddress(String ngoAddress) { this.ngoAddress = ngoAddress; }

    public String getNgoContactPhone() { return ngoContactPhone; }
    public void setNgoContactPhone(String ngoContactPhone) { this.ngoContactPhone = ngoContactPhone; }

    public Long getCollectorUserId() { return collectorUserId; }
    public void setCollectorUserId(Long collectorUserId) { this.collectorUserId = collectorUserId; }

    public String getCollectorName() { return collectorName; }
    public void setCollectorName(String collectorName) { this.collectorName = collectorName; }

    public String getCollectorPhone() { return collectorPhone; }
    public void setCollectorPhone(String collectorPhone) { this.collectorPhone = collectorPhone; }

    public String getCollectorPhoto() { return collectorPhoto; }
    public void setCollectorPhoto(String collectorPhoto) { this.collectorPhoto = collectorPhoto; }

    public String getCollectorDesignation() { return collectorDesignation; }
    public void setCollectorDesignation(String collectorDesignation) { this.collectorDesignation = collectorDesignation; }

    public String getOtpCode() { return otpCode; }
    public void setOtpCode(String otpCode) { this.otpCode = otpCode; }

    public LocalDateTime getOtpExpiresAt() { return otpExpiresAt; }
    public void setOtpExpiresAt(LocalDateTime otpExpiresAt) { this.otpExpiresAt = otpExpiresAt; }

    public PickupStatus getStatus() { return status; }
    public void setStatus(PickupStatus status) { this.status = status; }

    public LocalDateTime getAssignedAt() { return assignedAt; }
    public void setAssignedAt(LocalDateTime assignedAt) { this.assignedAt = assignedAt; }

    public LocalDateTime getAcceptedAt() { return acceptedAt; }
    public void setAcceptedAt(LocalDateTime acceptedAt) { this.acceptedAt = acceptedAt; }

    public LocalDateTime getCollectedAt() { return collectedAt; }
    public void setCollectedAt(LocalDateTime collectedAt) { this.collectedAt = collectedAt; }

    public LocalDateTime getDeliveredAt() { return deliveredAt; }
    public void setDeliveredAt(LocalDateTime deliveredAt) { this.deliveredAt = deliveredAt; }

    public String getFailureReason() { return failureReason; }
    public void setFailureReason(String failureReason) { this.failureReason = failureReason; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
}
