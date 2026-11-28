package com.foodbridge.controller;

import com.foodbridge.dto.admin.AdminDashboardStatsDto;
import com.foodbridge.dto.admin.UserManageRequest;
import com.foodbridge.dto.auth.UserSummaryDto;
import com.foodbridge.dto.claim.ClaimResponse;
import com.foodbridge.dto.collector.CollectorProfileResponse;
import com.foodbridge.dto.collector.CollectorReviewRequest;
import com.foodbridge.dto.common.ApiResponse;
import com.foodbridge.dto.donation.DonationResponse;
import com.foodbridge.dto.organization.OrganizationResponse;
import com.foodbridge.dto.organization.VerificationReviewRequest;
import com.foodbridge.dto.pickup.PickupResponse;
import com.foodbridge.entity.AuditLog;
import com.foodbridge.service.*;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasAuthority('ROLE_ADMIN')")
public class AdminController {

    private final AdminService adminService;
    private final OrganizationService organizationService;
    private final CollectorService collectorService;
    private final DonationService donationService;
    private final ClaimService claimService;
    private final PickupService pickupService;

    public AdminController(AdminService adminService,
                           OrganizationService organizationService,
                           CollectorService collectorService,
                           DonationService donationService,
                           ClaimService claimService,
                           PickupService pickupService) {
        this.adminService = adminService;
        this.organizationService = organizationService;
        this.collectorService = collectorService;
        this.donationService = donationService;
        this.claimService = claimService;
        this.pickupService = pickupService;
    }

    @GetMapping("/stats")
    public ResponseEntity<ApiResponse<AdminDashboardStatsDto>> getStats() {
        AdminDashboardStatsDto stats = adminService.getDashboardStats();
        return ResponseEntity.ok(ApiResponse.success(stats));
    }

    @GetMapping("/users")
    public ResponseEntity<ApiResponse<List<UserSummaryDto>>> getAllUsers() {
        List<UserSummaryDto> list = adminService.getAllUsers();
        return ResponseEntity.ok(ApiResponse.success(list));
    }

    @PostMapping("/users/status")
    public ResponseEntity<ApiResponse<UserSummaryDto>> updateUserStatus(@Valid @RequestBody UserManageRequest request) {
        UserSummaryDto updated = adminService.updateUserStatus(request);
        return ResponseEntity.ok(ApiResponse.success("User status updated", updated));
    }

    @GetMapping("/pending-ngos")
    public ResponseEntity<ApiResponse<List<OrganizationResponse>>> getPendingNgos() {
        List<OrganizationResponse> list = organizationService.getPendingNgoVerifications();
        return ResponseEntity.ok(ApiResponse.success(list));
    }

    @PostMapping("/ngo/review")
    public ResponseEntity<ApiResponse<OrganizationResponse>> reviewNgo(@Valid @RequestBody VerificationReviewRequest request) {
        OrganizationResponse reviewed = organizationService.reviewVerification(request);
        return ResponseEntity.ok(ApiResponse.success("NGO verification updated", reviewed));
    }

    @GetMapping("/pending-collectors")
    public ResponseEntity<ApiResponse<List<CollectorProfileResponse>>> getPendingCollectors() {
        List<CollectorProfileResponse> list = collectorService.getAllPendingCollectorsForAdmin();
        return ResponseEntity.ok(ApiResponse.success(list));
    }

    @PostMapping("/collector/review")
    public ResponseEntity<ApiResponse<CollectorProfileResponse>> reviewCollector(@Valid @RequestBody CollectorReviewRequest request) {
        CollectorProfileResponse reviewed = collectorService.reviewCollector(request);
        return ResponseEntity.ok(ApiResponse.success("Collector review updated", reviewed));
    }

    @GetMapping("/donations")
    public ResponseEntity<ApiResponse<List<DonationResponse>>> getAllDonations() {
        List<DonationResponse> list = donationService.getAllDonationsForAdmin();
        return ResponseEntity.ok(ApiResponse.success(list));
    }

    @GetMapping("/claims")
    public ResponseEntity<ApiResponse<List<ClaimResponse>>> getAllClaims() {
        List<ClaimResponse> list = claimService.getAllClaimsForAdmin();
        return ResponseEntity.ok(ApiResponse.success(list));
    }

    @GetMapping("/pickups")
    public ResponseEntity<ApiResponse<List<PickupResponse>>> getAllPickups() {
        List<PickupResponse> list = pickupService.getAllPickupsForAdmin();
        return ResponseEntity.ok(ApiResponse.success(list));
    }

    @GetMapping("/audit-logs")
    public ResponseEntity<ApiResponse<List<AuditLog>>> getAuditLogs() {
        List<AuditLog> list = adminService.getAuditLogs();
        return ResponseEntity.ok(ApiResponse.success(list));
    }
}
