package com.foodbridge.controller;

import com.foodbridge.dto.claim.ClaimResponse;
import com.foodbridge.dto.claim.CreateClaimRequest;
import com.foodbridge.dto.common.ApiResponse;
import com.foodbridge.service.ClaimService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/claims")
public class ClaimController {

    private final ClaimService claimService;

    public ClaimController(ClaimService claimService) {
        this.claimService = claimService;
    }

    @PostMapping
    @PreAuthorize("hasAuthority('ROLE_NGO')")
    public ResponseEntity<ApiResponse<ClaimResponse>> claimDonation(@Valid @RequestBody CreateClaimRequest request) {
        ClaimResponse response = claimService.claimDonation(request);
        return ResponseEntity.ok(ApiResponse.success("Donation claimed successfully", response));
    }

    @GetMapping("/my-claims")
    @PreAuthorize("hasAuthority('ROLE_NGO')")
    public ResponseEntity<ApiResponse<List<ClaimResponse>>> getMyNgoClaims() {
        List<ClaimResponse> list = claimService.getMyNgoClaims();
        return ResponseEntity.ok(ApiResponse.success(list));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<ClaimResponse>> getClaimById(@PathVariable Long id) {
        ClaimResponse response = claimService.getClaimById(id);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @GetMapping("/donation/{donationId}")
    public ResponseEntity<ApiResponse<List<ClaimResponse>>> getClaimsForDonation(@PathVariable Long donationId) {
        List<ClaimResponse> list = claimService.getClaimsForDonation(donationId);
        return ResponseEntity.ok(ApiResponse.success(list));
    }

    @PostMapping("/{id}/cancel")
    @PreAuthorize("hasAuthority('ROLE_NGO') or hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<ApiResponse<ClaimResponse>> cancelClaim(
            @PathVariable Long id,
            @RequestBody(required = false) Map<String, String> body) {
        String reason = body != null ? body.get("reason") : "NGO cancelled claim";
        ClaimResponse response = claimService.cancelClaim(id, reason);
        return ResponseEntity.ok(ApiResponse.success("Claim cancelled successfully", response));
    }
}
