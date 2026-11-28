package com.foodbridge.service.impl;

import com.foodbridge.dto.claim.ClaimResponse;
import com.foodbridge.dto.claim.CreateClaimRequest;
import com.foodbridge.entity.Claim;
import com.foodbridge.entity.Donation;
import com.foodbridge.entity.Organization;
import com.foodbridge.entity.PickupAssignment;
import com.foodbridge.enums.*;
import com.foodbridge.exception.*;
import com.foodbridge.repository.ClaimRepository;
import com.foodbridge.repository.DonationRepository;
import com.foodbridge.repository.OrganizationRepository;
import com.foodbridge.repository.PickupAssignmentRepository;
import com.foodbridge.security.SecurityUtils;
import com.foodbridge.security.UserPrincipal;
import com.foodbridge.service.AuditLogService;
import com.foodbridge.service.ClaimService;
import com.foodbridge.service.NotificationService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class ClaimServiceImpl implements ClaimService {

    private final ClaimRepository claimRepository;
    private final DonationRepository donationRepository;
    private final OrganizationRepository organizationRepository;
    private final PickupAssignmentRepository pickupAssignmentRepository;
    private final NotificationService notificationService;
    private final AuditLogService auditLogService;

    public ClaimServiceImpl(ClaimRepository claimRepository,
                            DonationRepository donationRepository,
                            OrganizationRepository organizationRepository,
                            PickupAssignmentRepository pickupAssignmentRepository,
                            NotificationService notificationService,
                            AuditLogService auditLogService) {
        this.claimRepository = claimRepository;
        this.donationRepository = donationRepository;
        this.organizationRepository = organizationRepository;
        this.pickupAssignmentRepository = pickupAssignmentRepository;
        this.notificationService = notificationService;
        this.auditLogService = auditLogService;
    }

    @Override
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public ClaimResponse claimDonation(CreateClaimRequest request) {
        UserPrincipal currentUser = SecurityUtils.getCurrentUser();
        if (currentUser.getRole() != RoleName.ROLE_NGO) {
            throw new UnauthorizedException("Only registered NGOs can claim donations");
        }

        Organization ngo = organizationRepository.findByUserId(currentUser.getId())
                .orElseThrow(() -> new BadRequestException("No NGO profile found for current user"));

        // Only verified NGOs are allowed to claim food donations (Section 8 & 9)
        if (ngo.getVerificationStatus() != VerificationStatus.VERIFIED) {
            throw new UnauthorizedException("Your organization must be verified by FoodBridge before you can claim donations. Current status: " + ngo.getVerificationStatus());
        }

        Donation donation = donationRepository.findById(request.getDonationId())
                .orElseThrow(() -> new ResourceNotFoundException("Donation not found with id: " + request.getDonationId()));

        // Prevent double claims
        if (donation.getStatus() != DonationStatus.AVAILABLE) {
            throw new DuplicateClaimException("This donation is no longer available. Status: " + donation.getStatus());
        }

        // Check pickup deadline
        if (donation.getPickupDeadline().isBefore(LocalDateTime.now())) {
            donation.setStatus(DonationStatus.EXPIRED);
            donationRepository.save(donation);
            throw new BadRequestException("This donation has expired and can no longer be claimed");
        }

        // Prevent NGO from claiming its own donation (if provider happens to have same account)
        if (donation.getProviderOrganization().getId().equals(ngo.getId())) {
            throw new BadRequestException("An organization cannot claim its own donation");
        }

        // Full allocation claim
        double quantity = request.getQuantity() != null ? request.getQuantity() : donation.getQuantity();
        if (quantity <= 0 || quantity > donation.getQuantity()) {
            throw new BadRequestException("Invalid claim quantity. Must be between 0 and " + donation.getQuantity());
        }

        Claim claim = new Claim();
        claim.setDonation(donation);
        claim.setNgoOrganization(ngo);
        claim.setClaimQuantity(quantity);
        claim.setStatus(ClaimStatus.ACTIVE);
        claim.setNotes(request.getNotes());
        claim = claimRepository.save(claim);

        // Update donation status transactionally
        donation.setStatus(DonationStatus.CLAIMED);
        donation = donationRepository.save(donation);

        // Notify Food Provider
        notificationService.createNotification(
                donation.getProviderOrganization().getUser(),
                "Donation Claimed!",
                "Your donation '" + donation.getFoodName() + "' was claimed by " + ngo.getName() + ". Please await collector assignment.",
                "DONATION_CLAIMED",
                "/dashboard/donations"
        );

        // Notify Claiming NGO
        notificationService.createNotification(
                ngo.getUser(),
                "Claim Successful",
                "You successfully claimed '" + donation.getFoodName() + "'. Please assign a collector for pickup.",
                "CLAIM_SUCCESS",
                "/dashboard/claims"
        );

        auditLogService.log(currentUser.getUsername(), currentUser.getRole().name(),
                "DONATION_CLAIM", "Claim", claim.getId(),
                "Donation " + donation.getId() + " claimed by NGO " + ngo.getName() + " (" + quantity + " " + donation.getUnit() + ")");

        return mapToResponse(claim);
    }

    @Override
    @Transactional(readOnly = true)
    public ClaimResponse getClaimById(Long claimId) {
        Claim claim = claimRepository.findById(claimId)
                .orElseThrow(() -> new ResourceNotFoundException("Claim not found with id: " + claimId));
        return mapToResponse(claim);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ClaimResponse> getMyNgoClaims() {
        Long userId = SecurityUtils.getCurrentUserId();
        Organization ngo = organizationRepository.findByUserId(userId)
                .orElseThrow(() -> new BadRequestException("Current user is not associated with an NGO"));

        return claimRepository.findByNgoOrganizationOrderByClaimedAtDesc(ngo).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<ClaimResponse> getClaimsForDonation(Long donationId) {
        Donation donation = donationRepository.findById(donationId)
                .orElseThrow(() -> new ResourceNotFoundException("Donation not found with id: " + donationId));

        return claimRepository.findByDonation(donation).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<ClaimResponse> getAllClaimsForAdmin() {
        return claimRepository.findAll().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public ClaimResponse cancelClaim(Long claimId, String reason) {
        UserPrincipal currentUser = SecurityUtils.getCurrentUser();
        Claim claim = claimRepository.findById(claimId)
                .orElseThrow(() -> new ResourceNotFoundException("Claim not found with id: " + claimId));

        boolean isNgoOwner = claim.getNgoOrganization().getUser().getId().equals(currentUser.getId());
        boolean isAdmin = currentUser.getRole() == RoleName.ROLE_ADMIN;

        if (!isNgoOwner && !isAdmin) {
            throw new UnauthorizedException("You are not authorized to cancel this claim");
        }

        if (claim.getStatus() != ClaimStatus.ACTIVE) {
            throw new InvalidStatusTransitionException("Only ACTIVE claims can be cancelled");
        }

        // If pickup has already occurred, cannot cancel claim
        Donation donation = claim.getDonation();
        if (donation.getStatus() == DonationStatus.COLLECTED || donation.getStatus() == DonationStatus.DELIVERED) {
            throw new InvalidStatusTransitionException("Cannot cancel claim: food has already been collected or delivered");
        }

        claim.setStatus(ClaimStatus.CANCELLED);
        claim.setNotes(claim.getNotes() != null ? claim.getNotes() + " [Cancelled: " + reason + "]" : "Cancelled: " + reason);
        claim = claimRepository.save(claim);

        // Return donation to AVAILABLE status if deadline still valid
        if (donation.getPickupDeadline().isAfter(LocalDateTime.now())) {
            donation.setStatus(DonationStatus.AVAILABLE);
        } else {
            donation.setStatus(DonationStatus.EXPIRED);
        }
        donationRepository.save(donation);

        // Cancel pickup assignment if one existed
        Optional<PickupAssignment> pickupOpt = pickupAssignmentRepository.findByClaim(claim);
        if (pickupOpt.isPresent()) {
            PickupAssignment pickup = pickupOpt.get();
            pickup.setStatus(PickupStatus.CANCELLED);
            pickup.setFailureReason("Claim was cancelled by NGO/Admin: " + reason);
            pickupAssignmentRepository.save(pickup);
        }

        // Notify Provider
        notificationService.createNotification(
                donation.getProviderOrganization().getUser(),
                "Claim Cancelled",
                "The claim for '" + donation.getFoodName() + "' was cancelled. The donation is back to AVAILABLE status.",
                "CLAIM_CANCELLED",
                "/dashboard/donations"
        );

        auditLogService.log(currentUser.getUsername(), currentUser.getRole().name(),
                "CLAIM_CANCEL", "Claim", claim.getId(), "Claim cancelled: " + reason);

        return mapToResponse(claim);
    }

    private ClaimResponse mapToResponse(Claim c) {
        ClaimResponse res = new ClaimResponse();
        res.setId(c.getId());
        res.setDonationId(c.getDonation().getId());
        res.setFoodName(c.getDonation().getFoodName());
        res.setQuantity(c.getClaimQuantity());
        res.setUnit(c.getDonation().getUnit().name());
        res.setPickupDeadline(c.getDonation().getPickupDeadline());
        res.setPickupAddress(c.getDonation().getPickupAddress());
        res.setProviderOrgId(c.getDonation().getProviderOrganization().getId());
        res.setProviderOrgName(c.getDonation().getProviderOrganization().getName());
        res.setProviderPhone(c.getDonation().getProviderOrganization().getContactPhone());

        res.setNgoOrgId(c.getNgoOrganization().getId());
        res.setNgoOrgName(c.getNgoOrganization().getName());

        res.setStatus(c.getStatus());
        res.setDonationStatus(c.getDonation().getStatus());
        res.setClaimedAt(c.getClaimedAt());
        res.setNotes(c.getNotes());

        Optional<PickupAssignment> pickupOpt = pickupAssignmentRepository.findByClaim(c);
        if (pickupOpt.isPresent()) {
            PickupAssignment p = pickupOpt.get();
            res.setPickupAssignmentId(p.getId());
            res.setAssignedCollectorId(p.getCollector().getId());
            res.setAssignedCollectorName(p.getCollector().getFullName());
            res.setAssignedCollectorPhone(p.getCollector().getPhone());
            res.setPickupStatus(p.getStatus().name());
        }

        return res;
    }
}
