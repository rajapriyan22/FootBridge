package com.foodbridge.service;

import com.foodbridge.dto.organization.OrganizationResponse;
import com.foodbridge.dto.organization.UpdateOrgRequest;
import com.foodbridge.dto.organization.VerificationReviewRequest;
import java.util.List;

public interface OrganizationService {
    OrganizationResponse getMyOrganization();
    OrganizationResponse getOrganizationById(Long id);
    List<OrganizationResponse> getPendingNgoVerifications();
    List<OrganizationResponse> getVerifiedNgos();
    List<OrganizationResponse> getAllNgosForPublic();
    OrganizationResponse updateOrganization(UpdateOrgRequest request);
    OrganizationResponse reviewVerification(VerificationReviewRequest request);
}
