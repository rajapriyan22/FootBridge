package com.foodbridge.dto.donation;

import com.foodbridge.enums.DonationStatus;
import com.foodbridge.enums.FoodCategory;
import com.foodbridge.enums.FoodType;
import com.foodbridge.enums.QuantityUnit;
import java.time.LocalDateTime;

public class DonationResponse {
    private Long id;
    private Long providerOrgId;
    private String providerOrgName;
    private String providerContactPhone;
    private String foodName;
    private FoodCategory category;
    private FoodType foodType;
    private Double quantity;
    private QuantityUnit unit;
    private LocalDateTime preparationTime;
    private LocalDateTime availableFrom;
    private LocalDateTime pickupDeadline;
    private String storageRequirements;
    private String description;
    private String imageUrl;
    private String pickupAddress;
    private Double latitude;
    private Double longitude;
    private DonationStatus status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    // Associated claim info if claimed
    private Long claimId;
    private Long claimingNgoId;
    private String claimingNgoName;

    // Associated pickup info if assigned
    private Long pickupAssignmentId;
    private String assignedCollectorName;
    private String assignedCollectorPhone;
    private String assignedCollectorPhoto;
    private String pickupStatus;

    public DonationResponse() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getProviderOrgId() { return providerOrgId; }
    public void setProviderOrgId(Long providerOrgId) { this.providerOrgId = providerOrgId; }

    public String getProviderOrgName() { return providerOrgName; }
    public void setProviderOrgName(String providerOrgName) { this.providerOrgName = providerOrgName; }

    public String getProviderContactPhone() { return providerContactPhone; }
    public void setProviderContactPhone(String providerContactPhone) { this.providerContactPhone = providerContactPhone; }

    public String getFoodName() { return foodName; }
    public void setFoodName(String foodName) { this.foodName = foodName; }

    public FoodCategory getCategory() { return category; }
    public void setCategory(FoodCategory category) { this.category = category; }

    public FoodType getFoodType() { return foodType; }
    public void setFoodType(FoodType foodType) { this.foodType = foodType; }

    public Double getQuantity() { return quantity; }
    public void setQuantity(Double quantity) { this.quantity = quantity; }

    public QuantityUnit getUnit() { return unit; }
    public void setUnit(QuantityUnit unit) { this.unit = unit; }

    public LocalDateTime getPreparationTime() { return preparationTime; }
    public void setPreparationTime(LocalDateTime preparationTime) { this.preparationTime = preparationTime; }

    public LocalDateTime getAvailableFrom() { return availableFrom; }
    public void setAvailableFrom(LocalDateTime availableFrom) { this.availableFrom = availableFrom; }

    public LocalDateTime getPickupDeadline() { return pickupDeadline; }
    public void setPickupDeadline(LocalDateTime pickupDeadline) { this.pickupDeadline = pickupDeadline; }

    public String getStorageRequirements() { return storageRequirements; }
    public void setStorageRequirements(String storageRequirements) { this.storageRequirements = storageRequirements; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }

    public String getPickupAddress() { return pickupAddress; }
    public void setPickupAddress(String pickupAddress) { this.pickupAddress = pickupAddress; }

    public Double getLatitude() { return latitude; }
    public void setLatitude(Double latitude) { this.latitude = latitude; }

    public Double getLongitude() { return longitude; }
    public void setLongitude(Double longitude) { this.longitude = longitude; }

    public DonationStatus getStatus() { return status; }
    public void setStatus(DonationStatus status) { this.status = status; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }

    public Long getClaimId() { return claimId; }
    public void setClaimId(Long claimId) { this.claimId = claimId; }

    public Long getClaimingNgoId() { return claimingNgoId; }
    public void setClaimingNgoId(Long claimingNgoId) { this.claimingNgoId = claimingNgoId; }

    public String getClaimingNgoName() { return claimingNgoName; }
    public void setClaimingNgoName(String claimingNgoName) { this.claimingNgoName = claimingNgoName; }

    public Long getPickupAssignmentId() { return pickupAssignmentId; }
    public void setPickupAssignmentId(Long pickupAssignmentId) { this.pickupAssignmentId = pickupAssignmentId; }

    public String getAssignedCollectorName() { return assignedCollectorName; }
    public void setAssignedCollectorName(String assignedCollectorName) { this.assignedCollectorName = assignedCollectorName; }

    public String getAssignedCollectorPhone() { return assignedCollectorPhone; }
    public void setAssignedCollectorPhone(String assignedCollectorPhone) { this.assignedCollectorPhone = assignedCollectorPhone; }

    public String getAssignedCollectorPhoto() { return assignedCollectorPhoto; }
    public void setAssignedCollectorPhoto(String assignedCollectorPhoto) { this.assignedCollectorPhoto = assignedCollectorPhoto; }

    public String getPickupStatus() { return pickupStatus; }
    public void setPickupStatus(String pickupStatus) { this.pickupStatus = pickupStatus; }
}
