package com.foodbridge.service.impl;

import com.foodbridge.dto.collector.CollectorAffiliationRequest;
import com.foodbridge.dto.collector.CollectorProfileResponse;
import com.foodbridge.dto.collector.CollectorReviewRequest;
import com.foodbridge.entity.CollectorProfile;
import com.foodbridge.entity.Organization;
import com.foodbridge.entity.User;
import com.foodbridge.enums.CollectorStatus;
import com.foodbridge.enums.RoleName;
import com.foodbridge.exception.BadRequestException;
import com.foodbridge.exception.ResourceNotFoundException;
import com.foodbridge.exception.UnauthorizedException;
import com.foodbridge.repository.CollectorProfileRepository;
import com.foodbridge.repository.OrganizationRepository;
import com.foodbridge.repository.UserRepository;
import com.foodbridge.security.SecurityUtils;
import com.foodbridge.security.UserPrincipal;
import com.foodbridge.service.AuditLogService;
import com.foodbridge.service.CollectorService;
import com.foodbridge.service.NotificationService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class CollectorServiceImpl implements CollectorService {

    private final CollectorProfileRepository collectorProfileRepository;
    private final OrganizationRepository organizationRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;
    private final AuditLogService auditLogService;

    public CollectorServiceImpl(CollectorProfileRepository collectorProfileRepository,
                                OrganizationRepository organizationRepository,
                                UserRepository userRepository,
                                NotificationService notificationService,
                                AuditLogService auditLogService) {
        this.collectorProfileRepository = collectorProfileRepository;
        this.organizationRepository = organizationRepository;
        this.userRepository = userRepository;
        this.notificationService = notificationService;
        this.auditLogService = auditLogService;
    }

    @Override
    @Transactional(readOnly = true)
    public CollectorProfileResponse getMyProfile() {
        Long userId = SecurityUtils.getCurrentUserId();
        CollectorProfile profile = collectorProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Collector profile not found"));
        return mapToResponse(profile);
    }

    @Override
    @Transactional
    public CollectorProfileResponse requestAffiliation(CollectorAffiliationRequest request) {
        Long userId = SecurityUtils.getCurrentUserId();
        CollectorProfile profile = collectorProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Collector profile not found"));

        Organization ngo = organizationRepository.findById(request.getOrganizationId())
                .orElseThrow(() -> new ResourceNotFoundException("NGO not found with id: " + request.getOrganizationId()));

        profile.setOrganization(ngo);
        if (request.getDesignation() != null) profile.setDesignation(request.getDesignation());
        if (request.getIdProofType() != null) profile.setIdProofType(request.getIdProofType());
        if (request.getIdProofNumber() != null) profile.setIdProofNumber(request.getIdProofNumber());
        profile.setStatus(CollectorStatus.PENDING);

        profile = collectorProfileRepository.save(profile);

        // Notify NGO owner
        notificationService.createNotification(
                ngo.getUser(),
                "New Collector Affiliation Request",
                profile.getUser().getFullName() + " has requested to join your NGO as a collector/volunteer.",
                "COLLECTOR_REQUEST",
                "/dashboard/collectors"
        );

        auditLogService.log(profile.getUser().getEmail(), "ROLE_COLLECTOR",
                "AFFILIATION_REQUEST", "CollectorProfile", profile.getId(),
                "Requested affiliation with NGO: " + ngo.getName());

        return mapToResponse(profile);
    }

    @Override
    @Transactional(readOnly = true)
    public List<CollectorProfileResponse> getCollectorsForMyNgo() {
        Long userId = SecurityUtils.getCurrentUserId();
        Organization ngo = organizationRepository.findByUserId(userId)
                .orElseThrow(() -> new BadRequestException("Current user is not associated with an NGO"));

        return collectorProfileRepository.findByOrganization(ngo).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<CollectorProfileResponse> getApprovedCollectorsForMyNgo() {
        Long userId = SecurityUtils.getCurrentUserId();
        Organization ngo = organizationRepository.findByUserId(userId)
                .orElseThrow(() -> new BadRequestException("Current user is not associated with an NGO"));

        return collectorProfileRepository
                .findByOrganizationAndStatusIn(ngo, Arrays.asList(CollectorStatus.APPROVED, CollectorStatus.VERIFIED))
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<CollectorProfileResponse> getCollectorsForNgo(Long ngoId) {
        Organization ngo = organizationRepository.findById(ngoId)
                .orElseThrow(() -> new ResourceNotFoundException("NGO not found with id: " + ngoId));

        return collectorProfileRepository.findByOrganization(ngo).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<CollectorProfileResponse> getAllPendingCollectorsForAdmin() {
        return collectorProfileRepository.findByStatus(CollectorStatus.PENDING).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public CollectorProfileResponse reviewCollector(CollectorReviewRequest request) {
        UserPrincipal currentUser = SecurityUtils.getCurrentUser();
        CollectorProfile profile = collectorProfileRepository.findById(request.getCollectorProfileId())
                .orElseThrow(() -> new ResourceNotFoundException("Collector profile not found with id: " + request.getCollectorProfileId()));

        // Verification authority: Admin can verify any collector, NGO can approve their own collectors
        boolean isAdmin = currentUser.getRole() == RoleName.ROLE_ADMIN;
        boolean isNgoOwner = profile.getOrganization() != null &&
                profile.getOrganization().getUser().getId().equals(currentUser.getId());

        if (!isAdmin && !isNgoOwner) {
            throw new UnauthorizedException("You are not authorized to review this collector profile");
        }

        profile.setStatus(request.getStatus());
        profile.setApprovalNotes(request.getNotes());
        profile = collectorProfileRepository.save(profile);

        // Notify collector
        notificationService.createNotification(
                profile.getUser(),
                "Collector Status Update",
                "Your collector application status has been updated to: " + request.getStatus().name() +
                        (request.getNotes() != null ? ". Notes: " + request.getNotes() : "."),
                "COLLECTOR_STATUS",
                "/dashboard/collector"
        );

        auditLogService.log(currentUser.getUsername(), currentUser.getRole().name(),
                "COLLECTOR_REVIEW", "CollectorProfile", profile.getId(),
                "Status set to " + request.getStatus().name());

        return mapToResponse(profile);
    }

    private CollectorProfileResponse mapToResponse(CollectorProfile profile) {
        CollectorProfileResponse res = new CollectorProfileResponse();
        res.setId(profile.getId());
        res.setUserId(profile.getUser().getId());
        res.setFullName(profile.getUser().getFullName());
        res.setEmail(profile.getUser().getEmail());
        res.setPhone(profile.getUser().getPhone());

        if (profile.getOrganization() != null) {
            res.setOrganizationId(profile.getOrganization().getId());
            res.setOrganizationName(profile.getOrganization().getName());
        }

        res.setDesignation(profile.getDesignation());
        res.setProfilePhotoUrl(profile.getProfilePhotoUrl());
        res.setIdProofType(profile.getIdProofType());
        res.setIdProofNumber(profile.getIdProofNumber());
        res.setStatus(profile.getStatus());
        res.setApprovalNotes(profile.getApprovalNotes());
        res.setCreatedAt(profile.getCreatedAt());
        return res;
    }
}
