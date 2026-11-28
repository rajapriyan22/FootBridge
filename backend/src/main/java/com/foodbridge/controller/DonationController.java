package com.foodbridge.controller;

import com.foodbridge.dto.common.ApiResponse;
import com.foodbridge.dto.donation.CreateDonationRequest;
import com.foodbridge.dto.donation.DonationResponse;
import com.foodbridge.dto.donation.UpdateDonationRequest;
import com.foodbridge.enums.FoodCategory;
import com.foodbridge.enums.FoodType;
import com.foodbridge.service.DonationService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/donations")
public class DonationController {

    private final DonationService donationService;

    public DonationController(DonationService donationService) {
        this.donationService = donationService;
    }

    @PostMapping
    @PreAuthorize("hasAuthority('ROLE_PROVIDER')")
    public ResponseEntity<ApiResponse<DonationResponse>> createDonation(@Valid @RequestBody CreateDonationRequest request) {
        DonationResponse response = donationService.createDonation(request);
        return ResponseEntity.ok(ApiResponse.success("Donation created successfully", response));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('ROLE_PROVIDER') or hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<ApiResponse<DonationResponse>> updateDonation(
            @PathVariable Long id,
            @Valid @RequestBody UpdateDonationRequest request) {
        DonationResponse response = donationService.updateDonation(id, request);
        return ResponseEntity.ok(ApiResponse.success("Donation updated successfully", response));
    }

    @PostMapping("/{id}/cancel")
    @PreAuthorize("hasAuthority('ROLE_PROVIDER') or hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<ApiResponse<DonationResponse>> cancelDonation(
            @PathVariable Long id,
            @RequestBody(required = false) Map<String, String> body) {
        String reason = body != null ? body.get("reason") : "Provider cancelled donation";
        DonationResponse response = donationService.cancelDonation(id, reason);
        return ResponseEntity.ok(ApiResponse.success("Donation cancelled successfully", response));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<DonationResponse>> getDonationById(@PathVariable Long id) {
        DonationResponse response = donationService.getDonationById(id);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @GetMapping("/my-donations")
    @PreAuthorize("hasAuthority('ROLE_PROVIDER')")
    public ResponseEntity<ApiResponse<List<DonationResponse>>> getMyProviderDonations() {
        List<DonationResponse> list = donationService.getMyProviderDonations();
        return ResponseEntity.ok(ApiResponse.success(list));
    }

    @GetMapping("/available")
    public ResponseEntity<ApiResponse<List<DonationResponse>>> getAvailableDonations(
            @RequestParam(required = false) FoodCategory category,
            @RequestParam(required = false) FoodType foodType,
            @RequestParam(required = false) String search) {
        List<DonationResponse> list = donationService.getAvailableDonations(category, foodType, search);
        return ResponseEntity.ok(ApiResponse.success(list));
    }

    @GetMapping("/public")
    public ResponseEntity<ApiResponse<List<DonationResponse>>> getPublicDonations() {
        List<DonationResponse> list = donationService.getPublicDonations();
        return ResponseEntity.ok(ApiResponse.success(list));
    }
}
