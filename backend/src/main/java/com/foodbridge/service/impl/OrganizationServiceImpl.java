package com.foodbridge.service.impl;

import com.foodbridge.dto.organization.OrganizationResponse;
import com.foodbridge.dto.organization.UpdateOrgRequest;
import com.foodbridge.dto.organization.VerificationReviewRequest;
import com.foodbridge.entity.Organization;
import com.foodbridge.entity.User;
import com.foodbridge.enums.OrgType;
import com.foodbridge.enums.RoleName;
import com.foodbridge.enums.VerificationStatus;
import com.foodbridge.exception.BadRequestException;
import com.foodbridge.exception.ResourceNotFoundException;
import com.foodbridge.exception.UnauthorizedException;
import com.foodbridge.repository.OrganizationRepository;
import com.foodbridge.repository.UserRepository;
import com.foodbridge.security.SecurityUtils;
import com.foodbridge.security.UserPrincipal;
import com.foodbridge.service.AuditLogService;
import com.foodbridge.service.NotificationService;
import com.foodbridge.service.OrganizationService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class OrganizationServiceImpl implements OrganizationService {

    private final OrganizationRepository organizationRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;
    private final AuditLogService auditLogService;

    public OrganizationServiceImpl(OrganizationRepository organizationRepository,
                                   UserRepository userRepository,
                                   NotificationService notificationService,
                                   AuditLogService auditLogService) {
        this.organizationRepository = organizationRepository;
        this.userRepository = userRepository;
        this.notificationService = notificationService;
        this.auditLogService = auditLogService;
    }

    @Override
    @Transactional(readOnly = true)
    public OrganizationResponse getMyOrganization() {
        Long userId = SecurityUtils.getCurrentUserId();
        Organization org = organizationRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("No organization associated with current user"));
        return mapToResponse(org);
    }

    @Override
    @Transactional(readOnly = true)
    public OrganizationResponse getOrganizationById(Long id) {
        Organization org = organizationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Organization not found with id: " + id));
        return mapToResponse(org);
    }

    @Override
    @Transactional(readOnly = true)
    public List<OrganizationResponse> getPendingNgoVerifications() {
        return organizationRepository.findByVerificationStatus(VerificationStatus.PENDING_VERIFICATION).stream()
                .filter(org -> org.getOrgType() == OrgType.NGO || org.getOrgType() == OrgType.SHELTER || org.getOrgType() == OrgType.COMMUNITY_KITCHEN)
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<OrganizationResponse> getVerifiedNgos() {
        return organizationRepository.findByVerificationStatus(VerificationStatus.VERIFIED).stream()
                .filter(org -> org.getOrgType() == OrgType.NGO || org.getOrgType() == OrgType.SHELTER || org.getOrgType() == OrgType.COMMUNITY_KITCHEN)
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<OrganizationResponse> getAllNgosForPublic() {
        List<OrgType> ngoTypes = Arrays.asList(OrgType.NGO, OrgType.SHELTER, OrgType.COMMUNITY_KITCHEN);
        return organizationRepository.findByOrgTypeIn(ngoTypes).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public OrganizationResponse updateOrganization(UpdateOrgRequest request) {
        Long userId = SecurityUtils.getCurrentUserId();
        Organization org = organizationRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("No organization profile found to update"));

        if (request.getName() != null) org.setName(request.getName().trim());
        if (request.getOrgType() != null) org.setOrgType(request.getOrgType());
        if (request.getRegNumber() != null) org.setRegNumber(request.getRegNumber().trim());
        if (request.getAddress() != null) org.setAddress(request.getAddress().trim());
        if (request.getLatitude() != null) org.setLatitude(request.getLatitude());
        if (request.getLongitude() != null) org.setLongitude(request.getLongitude());
        if (request.getContactPhone() != null) org.setContactPhone(request.getContactPhone().trim());
        if (request.getContactEmail() != null) org.setContactEmail(request.getContactEmail().trim());
        if (request.getDescription() != null) org.setDescription(request.getDescription().trim());
        if (request.getServiceArea() != null) org.setServiceArea(request.getServiceArea().trim());
        if (request.getBeneficiaryCapacity() != null) org.setBeneficiaryCapacity(request.getBeneficiaryCapacity());
        if (request.getSupportingDocs() != null) org.setSupportingDocs(request.getSupportingDocs().trim());

        // If organization was previously in NEEDS_CORRECTION and updates docs, reset to PENDING_VERIFICATION
        if (org.getVerificationStatus() == VerificationStatus.NEEDS_CORRECTION) {
            org.setVerificationStatus(VerificationStatus.PENDING_VERIFICATION);
        }

        org = organizationRepository.save(org);
        auditLogService.log(SecurityUtils.getCurrentUserEmail(), SecurityUtils.getCurrentUser().getRole().name(),
                "ORG_UPDATE", "Organization", org.getId(), "Organization details updated");

        return mapToResponse(org);
    }

    @Override
    @Transactional
    public OrganizationResponse reviewVerification(VerificationReviewRequest request) {
        UserPrincipal currentUser = SecurityUtils.getCurrentUser();
        if (currentUser.getRole() != RoleName.ROLE_ADMIN) {
            throw new UnauthorizedException("Only platform administrators can review organization verification");
        }

        Organization org = organizationRepository.findById(request.getOrganizationId())
                .orElseThrow(() -> new ResourceNotFoundException("Organization not found with id: " + request.getOrganizationId()));

        org.setVerificationStatus(request.getStatus());
        org.setVerificationNotes(request.getNotes());
        if (request.getStatus() == VerificationStatus.VERIFIED) {
            org.setVerifiedAt(LocalDateTime.now());
        }

        org = organizationRepository.save(org);

        // Notify NGO owner
        String title = "Organization Verification: " + request.getStatus().name();
        String msg = "Your organization verification status has been updated to " + request.getStatus().name() +
                (request.getNotes() != null ? ". Notes: " + request.getNotes() : ".");
        notificationService.createNotification(org.getUser(), title, msg, "VERIFICATION_RESULT", "/dashboard/verification");

        auditLogService.log(currentUser.getUsername(), currentUser.getRole().name(),
                "VERIFICATION_REVIEW", "Organization", org.getId(),
                "Status set to " + request.getStatus().name() + "; notes: " + request.getNotes());

        return mapToResponse(org);
    }

    private OrganizationResponse mapToResponse(Organization org) {
        OrganizationResponse res = new OrganizationResponse();
        res.setId(org.getId());
        res.setUserId(org.getUser().getId());
        res.setUserEmail(org.getUser().getEmail());
        res.setUserName(org.getUser().getFullName());
        res.setName(org.getName());
        res.setOrgType(org.getOrgType());
        res.setRegNumber(org.getRegNumber());
        res.setAddress(org.getAddress());
        res.setLatitude(org.getLatitude());
        res.setLongitude(org.getLongitude());
        res.setContactPhone(org.getContactPhone());
        res.setContactEmail(org.getContactEmail());
        res.setDescription(org.getDescription());
        res.setServiceArea(org.getServiceArea());
        res.setBeneficiaryCapacity(org.getBeneficiaryCapacity());
        res.setSupportingDocs(org.getSupportingDocs());
        res.setVerificationStatus(org.getVerificationStatus());
        res.setVerificationNotes(org.getVerificationNotes());
        res.setVerifiedAt(org.getVerifiedAt());
        res.setCreatedAt(org.getCreatedAt());
        return res;
    }
}
