package com.foodbridge.service.impl;

import com.foodbridge.dto.pickup.AssignCollectorRequest;
import com.foodbridge.dto.pickup.ConfirmDeliveryRequest;
import com.foodbridge.dto.pickup.PickupResponse;
import com.foodbridge.dto.pickup.VerifyOtpRequest;
import com.foodbridge.entity.*;
import com.foodbridge.enums.*;
import com.foodbridge.exception.*;
import com.foodbridge.repository.*;
import com.foodbridge.security.SecurityUtils;
import com.foodbridge.security.UserPrincipal;
import com.foodbridge.service.AuditLogService;
import com.foodbridge.service.NotificationService;
import com.foodbridge.service.PickupService;
import com.foodbridge.util.OtpGenerator;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class PickupServiceImpl implements PickupService {

    private final PickupAssignmentRepository pickupAssignmentRepository;
    private final ClaimRepository claimRepository;
    private final DonationRepository donationRepository;
    private final UserRepository userRepository;
    private final CollectorProfileRepository collectorProfileRepository;
    private final OrganizationRepository organizationRepository;
    private final NotificationService notificationService;
    private final AuditLogService auditLogService;

    public PickupServiceImpl(PickupAssignmentRepository pickupAssignmentRepository,
                             ClaimRepository claimRepository,
                             DonationRepository donationRepository,
                             UserRepository userRepository,
                             CollectorProfileRepository collectorProfileRepository,
                             OrganizationRepository organizationRepository,
                             NotificationService notificationService,
                             AuditLogService auditLogService) {
        this.pickupAssignmentRepository = pickupAssignmentRepository;
        this.claimRepository = claimRepository;
        this.donationRepository = donationRepository;
        this.userRepository = userRepository;
        this.collectorProfileRepository = collectorProfileRepository;
        this.organizationRepository = organizationRepository;
        this.notificationService = notificationService;
        this.auditLogService = auditLogService;
    }

    @Override
    @Transactional
    public PickupResponse assignCollector(AssignCollectorRequest request) {
        UserPrincipal currentUser = SecurityUtils.getCurrentUser();
        Claim claim = claimRepository.findById(request.getClaimId())
                .orElseThrow(() -> new ResourceNotFoundException("Claim not found with id: " + request.getClaimId()));

        boolean isClaimNgo = claim.getNgoOrganization().getUser().getId().equals(currentUser.getId());
        boolean isAdmin = currentUser.getRole() == RoleName.ROLE_ADMIN;

        if (!isClaimNgo && !isAdmin) {
            throw new UnauthorizedException("Only the claiming NGO or admin can assign a collector to this claim");
        }

        if (claim.getStatus() != ClaimStatus.ACTIVE) {
            throw new BadRequestException("Cannot assign collector to a claim that is not ACTIVE");
        }

        User collector = userRepository.findById(request.getCollectorUserId())
                .orElseThrow(() -> new ResourceNotFoundException("Collector user not found with id: " + request.getCollectorUserId()));

        if (collector.getRole() != RoleName.ROLE_COLLECTOR) {
            throw new BadRequestException("Selected user does not have the COLLECTOR role");
        }

        // Validate collector affiliation & approval with NGO
        CollectorProfile collectorProfile = collectorProfileRepository.findByUser(collector)
                .orElseThrow(() -> new BadRequestException("No collector profile registered for user"));

        if (collectorProfile.getOrganization() == null ||
                !collectorProfile.getOrganization().getId().equals(claim.getNgoOrganization().getId())) {
            throw new BadRequestException("Collector is not affiliated with your organization (" + claim.getNgoOrganization().getName() + ")");
        }

        if (collectorProfile.getStatus() != CollectorStatus.APPROVED && collectorProfile.getStatus() != CollectorStatus.VERIFIED) {
            throw new BadRequestException("Collector must be APPROVED or VERIFIED before accepting assignments. Current status: " + collectorProfile.getStatus());
        }

        // Generate secure 6-digit OTP
        String rawOtp = OtpGenerator.generate6DigitOtp();
        String otpHash = OtpGenerator.hashOtp(rawOtp);

        PickupAssignment assignment = pickupAssignmentRepository.findByClaim(claim)
                .orElse(new PickupAssignment());

        assignment.setClaim(claim);
        assignment.setCollector(collector);
        assignment.setOtpCode(rawOtp);
        assignment.setOtpHash(otpHash);
        assignment.setFailedOtpAttempts(0);
        assignment.setOtpExpiresAt(claim.getDonation().getPickupDeadline());
        assignment.setStatus(PickupStatus.ASSIGNED);
        assignment.setNotes(request.getNotes());
        assignment = pickupAssignmentRepository.save(assignment);

        // Update donation status
        Donation donation = claim.getDonation();
        donation.setStatus(DonationStatus.PICKUP_ASSIGNED);
        donationRepository.save(donation);

        // Notify collector
        notificationService.createNotification(
                collector,
                "New Food Pickup Task Assigned",
                "You have been assigned to pick up '" + donation.getFoodName() + "' from " +
                        donation.getProviderOrganization().getName() + ". Deadline: " + donation.getPickupDeadline(),
                "PICKUP_ASSIGNED",
                "/dashboard/collector"
        );

        // Notify provider
        notificationService.createNotification(
                donation.getProviderOrganization().getUser(),
                "Collector Assigned",
                collector.getFullName() + " from " + claim.getNgoOrganization().getName() +
                        " has been assigned for pickup. Verify OTP upon arrival.",
                "COLLECTOR_ASSIGNED",
                "/dashboard/donations"
        );

        auditLogService.log(currentUser.getUsername(), currentUser.getRole().name(),
                "PICKUP_ASSIGNED", "PickupAssignment", assignment.getId(),
                "Assigned collector " + collector.getFullName() + " for donation " + donation.getId());

        return mapToResponse(assignment, currentUser);
    }

    @Override
    @Transactional
    public PickupResponse acceptAssignment(Long pickupId) {
        UserPrincipal currentUser = SecurityUtils.getCurrentUser();
        PickupAssignment pickup = pickupAssignmentRepository.findById(pickupId)
                .orElseThrow(() -> new ResourceNotFoundException("Pickup assignment not found with id: " + pickupId));

        if (!pickup.getCollector().getId().equals(currentUser.getId()) && currentUser.getRole() != RoleName.ROLE_ADMIN) {
            throw new UnauthorizedException("Only the assigned collector can accept this assignment");
        }

        if (pickup.getStatus() != PickupStatus.ASSIGNED) {
            throw new InvalidStatusTransitionException("Pickup assignment is already in status: " + pickup.getStatus());
        }

        pickup.setStatus(PickupStatus.ACCEPTED);
        pickup.setAcceptedAt(LocalDateTime.now());
        pickup = pickupAssignmentRepository.save(pickup);

        auditLogService.log(currentUser.getUsername(), currentUser.getRole().name(),
                "PICKUP_ACCEPTED", "PickupAssignment", pickup.getId(), "Assignment accepted by collector");

        return mapToResponse(pickup, currentUser);
    }

    @Override
    @Transactional
    public PickupResponse markInTransit(Long pickupId) {
        UserPrincipal currentUser = SecurityUtils.getCurrentUser();
        PickupAssignment pickup = pickupAssignmentRepository.findById(pickupId)
                .orElseThrow(() -> new ResourceNotFoundException("Pickup assignment not found with id: " + pickupId));

        if (!pickup.getCollector().getId().equals(currentUser.getId()) && currentUser.getRole() != RoleName.ROLE_ADMIN) {
            throw new UnauthorizedException("Only the assigned collector can update transit status");
        }

        pickup.setStatus(PickupStatus.IN_TRANSIT);
        pickup = pickupAssignmentRepository.save(pickup);

        return mapToResponse(pickup, currentUser);
    }

    @Override
    @Transactional
    public PickupResponse verifyOtpAndCollect(VerifyOtpRequest request) {
        UserPrincipal currentUser = SecurityUtils.getCurrentUser();
        PickupAssignment pickup = pickupAssignmentRepository.findById(request.getPickupAssignmentId())
                .orElseThrow(() -> new ResourceNotFoundException("Pickup assignment not found with id: " + request.getPickupAssignmentId()));

        Donation donation = pickup.getClaim().getDonation();
        boolean isProvider = donation.getProviderOrganization().getUser().getId().equals(currentUser.getId());
        boolean isCollector = pickup.getCollector().getId().equals(currentUser.getId());
        boolean isAdmin = currentUser.getRole() == RoleName.ROLE_ADMIN;

        if (!isProvider && !isCollector && !isAdmin) {
            throw new UnauthorizedException("Only the provider organization or assigned collector can execute pickup OTP verification");
        }

        if (pickup.getStatus() == PickupStatus.COLLECTED || pickup.getStatus() == PickupStatus.DELIVERED) {
            throw new InvalidStatusTransitionException("Food has already been collected/verified");
        }

        // Check retry limits (Section 11: Retry limit & security)
        if (pickup.getFailedOtpAttempts() >= 5) {
            pickup.setStatus(PickupStatus.FAILED);
            pickup.setFailureReason("Exceeded maximum OTP verification attempts (5)");
            pickupAssignmentRepository.save(pickup);
            donation.setStatus(DonationStatus.PICKUP_FAILED);
            donationRepository.save(donation);
            throw new BadRequestException("Exceeded maximum OTP verification attempts. Pickup marked as FAILED.");
        }

        // Check OTP expiration
        if (pickup.getOtpExpiresAt() != null && pickup.getOtpExpiresAt().isBefore(LocalDateTime.now())) {
            throw new BadRequestException("OTP has expired. Pickup deadline was " + pickup.getOtpExpiresAt());
        }

        // Verify OTP against secure hash
        boolean isValid = OtpGenerator.verifyOtp(request.getOtpCode(), pickup.getOtpHash());
        if (!isValid) {
            pickup.setFailedOtpAttempts(pickup.getFailedOtpAttempts() + 1);
            pickupAssignmentRepository.save(pickup);
            int remaining = 5 - pickup.getFailedOtpAttempts();
            throw new BadRequestException("Invalid OTP code. Remaining attempts: " + remaining);
        }

        // OTP Validated! Handover confirmed.
        pickup.setStatus(PickupStatus.COLLECTED);
        pickup.setCollectedAt(LocalDateTime.now());
        pickup.setVerifiedByActorEmail(currentUser.getUsername());
        pickup = pickupAssignmentRepository.save(pickup);

        donation.setStatus(DonationStatus.COLLECTED);
        donationRepository.save(donation);

        // Notify NGO
        notificationService.createNotification(
                pickup.getClaim().getNgoOrganization().getUser(),
                "Food Picked Up!",
                pickup.getCollector().getFullName() + " has successfully collected '" + donation.getFoodName() + "' and is in transit.",
                "PICKUP_COLLECTED",
                "/dashboard/claims"
        );

        auditLogService.log(currentUser.getUsername(), currentUser.getRole().name(),
                "OTP_VERIFIED_HANDOVER", "PickupAssignment", pickup.getId(),
                "OTP verified successfully. Food handed over to collector " + pickup.getCollector().getFullName());

        return mapToResponse(pickup, currentUser);
    }

    @Override
    @Transactional
    public PickupResponse confirmDelivery(ConfirmDeliveryRequest request) {
        UserPrincipal currentUser = SecurityUtils.getCurrentUser();
        PickupAssignment pickup = pickupAssignmentRepository.findById(request.getPickupAssignmentId())
                .orElseThrow(() -> new ResourceNotFoundException("Pickup assignment not found with id: " + request.getPickupAssignmentId()));

        Donation donation = pickup.getClaim().getDonation();
        Claim claim = pickup.getClaim();

        boolean isCollector = pickup.getCollector().getId().equals(currentUser.getId());
        boolean isNgo = claim.getNgoOrganization().getUser().getId().equals(currentUser.getId());
        boolean isAdmin = currentUser.getRole() == RoleName.ROLE_ADMIN;

        if (!isCollector && !isNgo && !isAdmin) {
            throw new UnauthorizedException("Only the assigned collector or recipient NGO can confirm food delivery");
        }

        if (pickup.getStatus() != PickupStatus.COLLECTED && pickup.getStatus() != PickupStatus.IN_TRANSIT) {
            throw new InvalidStatusTransitionException("Food must be collected before delivery can be confirmed. Current status: " + pickup.getStatus());
        }

        pickup.setStatus(PickupStatus.DELIVERED);
        pickup.setDeliveredAt(LocalDateTime.now());
        if (request.getConditionNotes() != null) {
            pickup.setNotes((pickup.getNotes() != null ? pickup.getNotes() + " | " : "") + "Delivery notes: " + request.getConditionNotes());
        }
        pickup = pickupAssignmentRepository.save(pickup);

        donation.setStatus(DonationStatus.DELIVERED);
        donationRepository.save(donation);

        claim.setStatus(ClaimStatus.COMPLETED);
        claimRepository.save(claim);

        // Notify Food Provider
        notificationService.createNotification(
                donation.getProviderOrganization().getUser(),
                "Donation Successfully Delivered!",
                "Great news! Your donation of '" + donation.getFoodName() + "' has been successfully delivered to " +
                        claim.getNgoOrganization().getName() + ". Thank you for fighting food waste!",
                "DONATION_DELIVERED",
                "/dashboard/history"
        );

        auditLogService.log(currentUser.getUsername(), currentUser.getRole().name(),
                "DELIVERY_CONFIRMED", "PickupAssignment", pickup.getId(),
                "Food delivered to NGO " + claim.getNgoOrganization().getName() + ". Status set to DELIVERED.");

        return mapToResponse(pickup, currentUser);
    }

    @Override
    @Transactional(readOnly = true)
    public PickupResponse getPickupById(Long pickupId) {
        UserPrincipal currentUser = SecurityUtils.getCurrentUser();
        PickupAssignment pickup = pickupAssignmentRepository.findById(pickupId)
                .orElseThrow(() -> new ResourceNotFoundException("Pickup assignment not found with id: " + pickupId));
        return mapToResponse(pickup, currentUser);
    }

    @Override
    @Transactional(readOnly = true)
    public List<PickupResponse> getMyCollectorPickups() {
        Long userId = SecurityUtils.getCurrentUserId();
        User collector = userRepository.findById(userId)
                .orElseThrow(() -> new BadRequestException("User not found"));

        UserPrincipal currentUser = SecurityUtils.getCurrentUser();
        return pickupAssignmentRepository.findByCollectorOrderByAssignedAtDesc(collector).stream()
                .map(p -> mapToResponse(p, currentUser))
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<PickupResponse> getPickupsForMyProvider() {
        Long userId = SecurityUtils.getCurrentUserId();
        Organization providerOrg = organizationRepository.findByUserId(userId)
                .orElseThrow(() -> new BadRequestException("Current user is not associated with a provider organization"));

        UserPrincipal currentUser = SecurityUtils.getCurrentUser();
        return pickupAssignmentRepository.findByProviderOrgId(providerOrg.getId()).stream()
                .map(p -> mapToResponse(p, currentUser))
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<PickupResponse> getPickupsForMyNgo() {
        Long userId = SecurityUtils.getCurrentUserId();
        Organization ngoOrg = organizationRepository.findByUserId(userId)
                .orElseThrow(() -> new BadRequestException("Current user is not associated with an NGO"));

        UserPrincipal currentUser = SecurityUtils.getCurrentUser();
        return pickupAssignmentRepository.findByNgoOrgId(ngoOrg.getId()).stream()
                .map(p -> mapToResponse(p, currentUser))
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<PickupResponse> getAllPickupsForAdmin() {
        UserPrincipal currentUser = SecurityUtils.getCurrentUser();
        return pickupAssignmentRepository.findAll().stream()
                .map(p -> mapToResponse(p, currentUser))
                .collect(Collectors.toList());
    }

    private PickupResponse mapToResponse(PickupAssignment p, UserPrincipal currentUser) {
        PickupResponse res = new PickupResponse();
        res.setId(p.getId());
        res.setClaimId(p.getClaim().getId());
        res.setDonationId(p.getClaim().getDonation().getId());
        res.setFoodName(p.getClaim().getDonation().getFoodName());
        res.setQuantity(p.getClaim().getClaimQuantity());
        res.setUnit(p.getClaim().getDonation().getUnit().name());
        res.setPickupDeadline(p.getClaim().getDonation().getPickupDeadline());

        Donation donation = p.getClaim().getDonation();
        res.setProviderOrgId(donation.getProviderOrganization().getId());
        res.setProviderOrgName(donation.getProviderOrganization().getName());
        res.setProviderPhone(donation.getProviderOrganization().getContactPhone());
        res.setPickupAddress(donation.getPickupAddress());
        res.setLatitude(donation.getLatitude());
        res.setLongitude(donation.getLongitude());

        Organization ngo = p.getClaim().getNgoOrganization();
        res.setNgoOrgId(ngo.getId());
        res.setNgoOrgName(ngo.getName());
        res.setNgoAddress(ngo.getAddress());
        res.setNgoContactPhone(ngo.getContactPhone());

        res.setCollectorUserId(p.getCollector().getId());
        res.setCollectorName(p.getCollector().getFullName());
        res.setCollectorPhone(p.getCollector().getPhone());

        collectorProfileRepository.findByUser(p.getCollector()).ifPresent(prof -> {
            res.setCollectorPhoto(prof.getProfilePhotoUrl());
            res.setCollectorDesignation(prof.getDesignation());
        });

        // OTP Security rule (Section 11): OTP code is exposed ONLY to the authorized collector and provider organization
        boolean isCollector = currentUser != null && p.getCollector().getId().equals(currentUser.getId());
        boolean isProvider = currentUser != null && donation.getProviderOrganization().getUser().getId().equals(currentUser.getId());
        boolean isAdmin = currentUser != null && currentUser.getRole() == RoleName.ROLE_ADMIN;

        if (isCollector || isProvider || isAdmin) {
            res.setOtpCode(p.getOtpCode());
            res.setOtpExpiresAt(p.getOtpExpiresAt());
        }

        res.setStatus(p.getStatus());
        res.setAssignedAt(p.getAssignedAt());
        res.setAcceptedAt(p.getAcceptedAt());
        res.setCollectedAt(p.getCollectedAt());
        res.setDeliveredAt(p.getDeliveredAt());
        res.setFailureReason(p.getFailureReason());
        res.setNotes(p.getNotes());

        return res;
    }
}
