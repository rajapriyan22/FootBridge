package com.foodbridge.service;

import com.foodbridge.dto.claim.ClaimResponse;
import com.foodbridge.dto.claim.CreateClaimRequest;
import java.util.List;

public interface ClaimService {
    ClaimResponse claimDonation(CreateClaimRequest request);
    ClaimResponse getClaimById(Long claimId);
    List<ClaimResponse> getMyNgoClaims();
    List<ClaimResponse> getClaimsForDonation(Long donationId);
    List<ClaimResponse> getAllClaimsForAdmin();
    ClaimResponse cancelClaim(Long claimId, String reason);
}
