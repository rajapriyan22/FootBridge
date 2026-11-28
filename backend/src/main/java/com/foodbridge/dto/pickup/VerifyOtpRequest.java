package com.foodbridge.dto.pickup;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

public class VerifyOtpRequest {

    @NotNull(message = "Pickup assignment ID is required")
    private Long pickupAssignmentId;

    @NotBlank(message = "OTP code is required")
    @Pattern(regexp = "^[0-9]{6}$", message = "OTP must be exactly 6 digits")
    private String otpCode;

    public VerifyOtpRequest() {}

    public Long getPickupAssignmentId() { return pickupAssignmentId; }
    public void setPickupAssignmentId(Long pickupAssignmentId) { this.pickupAssignmentId = pickupAssignmentId; }

    public String getOtpCode() { return otpCode; }
    public void setOtpCode(String otpCode) { this.otpCode = otpCode; }
}
