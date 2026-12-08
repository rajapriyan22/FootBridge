package com.foodbridge.service.impl;

import com.foodbridge.dto.donation.CreateDonationRequest;
import com.foodbridge.dto.donation.DonationResponse;
import com.foodbridge.dto.donation.UpdateDonationRequest;
import com.foodbridge.entity.Claim;
import com.foodbridge.entity.Donation;
import com.foodbridge.entity.Organization;
import com.foodbridge.entity.PickupAssignment;
import com.foodbridge.enums.*;
import com.foodbridge.exception.BadRequestException;
import com.foodbridge.exception.InvalidStatusTransitionException;
import com.foodbridge.exception.ResourceNotFoundException;
import com.foodbridge.exception.UnauthorizedException;
import com.foodbridge.repository.ClaimRepository;
import com.foodbridge.repository.DonationRepository;
import com.foodbridge.repository.OrganizationRepository;
import com.foodbridge.repository.PickupAssignmentRepository;
import com.foodbridge.security.SecurityUtils;
import com.foodbridge.security.UserPrincipal;
import com.foodbridge.service.AuditLogService;
import com.foodbridge.service.DonationService;
import com.foodbridge.service.NotificationService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class DonationServiceImpl implements DonationService {

    private final DonationRepository donationRepository;
    private final OrganizationRepository organizationRepository;
    private final ClaimRepository claimRepository;
    private final PickupAssignmentRepository pickupAssignmentRepository;
    private final NotificationService notificationService;
    private final AuditLogService auditLogService;

    public DonationServiceImpl(DonationRepository donationRepository,
                               OrganizationRepository organizationRepository,
                               ClaimRepository claimRepository,
                               PickupAssignmentRepository pickupAssignmentRepository,
                               NotificationService notificationService,
                               AuditLogService auditLogService) {
        this.donationRepository = donationRepository;
        this.organizationRepository = organizationRepository;
        this.claimRepository = claimRepository;
        this.pickupAssignmentRepository = pickupAssignmentRepository;
        this.notificationService = notificationService;
        this.auditLogService = auditLogService;
    }

    @Override
    @Transactional
    public DonationResponse createDonation(CreateDonationRequest request) {
        UserPrincipal currentUser = SecurityUtils.getCurrentUser();
        if (currentUser.getRole() != RoleName.ROLE_PROVIDER) {
            throw new UnauthorizedException("Only registered food providers can create donations");
        }

        Organization providerOrg = organizationRepository.findByUserId(currentUser.getId())
                .orElseThrow(() -> new BadRequestException("No provider organization profile found for user"));

        // Validate business timing rules
        if (request.getPickupDeadline().isBefore(LocalDateTime.now())) {
            throw new BadRequestException("Pickup deadline must be in the future");
        }
        if (request.getAvailableFrom().isAfter(request.getPickupDeadline())) {
            throw new BadRequestException("Available from time cannot be after pickup deadline");
        }
        if (request.getPreparationTime().isAfter(request.getAvailableFrom())) {
            throw new BadRequestException("Preparation time cannot be after available from time");
        }
        if (request.getQuantity() <= 0) {
            throw new BadRequestException("Quantity must be strictly greater than zero");
        }

        Donation donation = new Donation();
        donation.setProviderOrganization(providerOrg);
        donation.setFoodName(request.getFoodName().trim());
        donation.setCategory(request.getCategory());
        donation.setFoodType(request.getFoodType());
        donation.setQuantity(request.getQuantity());
        donation.setUnit(request.getUnit());
        donation.setPreparationTime(request.getPreparationTime());
        donation.setAvailableFrom(request.getAvailableFrom());
        donation.setPickupDeadline(request.getPickupDeadline());
        donation.setStorageRequirements(request.getStorageRequirements());
        donation.setDescription(request.getDescription());
        donation.setImageUrl(request.getImageUrl());
        donation.setPickupAddress(request.getPickupAddress().trim());
        donation.setLatitude(request.getLatitude() != null ? request.getLatitude() : providerOrg.getLatitude());
        donation.setLongitude(request.getLongitude() != null ? request.getLongitude() : providerOrg.getLongitude());
        donation.setStatus(DonationStatus.AVAILABLE);

        donation = donationRepository.save(donation);

        auditLogService.log(currentUser.getUsername(), currentUser.getRole().name(),
                "DONATION_CREATE", "Donation", donation.getId(),
                "Created donation: " + donation.getFoodName() + " (" + donation.getQuantity() + " " + donation.getUnit() + ")");

        return mapToResponse(donation);
    }

    @Override
    @Transactional
    public DonationResponse updateDonation(Long donationId, UpdateDonationRequest request) {
        UserPrincipal currentUser = SecurityUtils.getCurrentUser();
        Donation donation = donationRepository.findById(donationId)
                .orElseThrow(() -> new ResourceNotFoundException("Donation not found with id: " + donationId));

        if (!donation.getProviderOrganization().getUser().getId().equals(currentUser.getId())
                && currentUser.getRole() != RoleName.ROLE_ADMIN) {
            throw new UnauthorizedException("You do not own this donation and cannot edit it");
        }

        if (donation.getStatus() != DonationStatus.AVAILABLE) {
            throw new InvalidStatusTransitionException("Only donations in AVAILABLE status can be edited");
        }

        if (request.getFoodName() != null) donation.setFoodName(request.getFoodName().trim());
        if (request.getCategory() != null) donation.setCategory(request.getCategory());
        if (request.getFoodType() != null) donation.setFoodType(request.getFoodType());
        if (request.getQuantity() != null) {
            if (request.getQuantity() <= 0) throw new BadRequestException("Quantity must be greater than zero");
            donation.setQuantity(request.getQuantity());
        }
        if (request.getUnit() != null) donation.setUnit(request.getUnit());
        if (request.getPreparationTime() != null) donation.setPreparationTime(request.getPreparationTime());
        if (request.getAvailableFrom() != null) donation.setAvailableFrom(request.getAvailableFrom());
        if (request.getPickupDeadline() != null) {
            if (request.getPickupDeadline().isBefore(LocalDateTime.now())) {
                throw new BadRequestException("Pickup deadline must be in the future");
            }
            donation.setPickupDeadline(request.getPickupDeadline());
        }
        if (request.getStorageRequirements() != null) donation.setStorageRequirements(request.getStorageRequirements());
        if (request.getDescription() != null) donation.setDescription(request.getDescription());
        if (request.getImageUrl() != null) donation.setImageUrl(request.getImageUrl());
        if (request.getPickupAddress() != null) donation.setPickupAddress(request.getPickupAddress().trim());
        if (request.getLatitude() != null) donation.setLatitude(request.getLatitude());
        if (request.getLongitude() != null) donation.setLongitude(request.getLongitude());

        donation = donationRepository.save(donation);

        auditLogService.log(currentUser.getUsername(), currentUser.getRole().name(),
                "DONATION_UPDATE", "Donation", donation.getId(), "Donation updated");

        return mapToResponse(donation);
    }

    @Override
    @Transactional
    public DonationResponse cancelDonation(Long donationId, String reason) {
        UserPrincipal currentUser = SecurityUtils.getCurrentUser();
        Donation donation = donationRepository.findById(donationId)
                .orElseThrow(() -> new ResourceNotFoundException("Donation not found with id: " + donationId));

        boolean isOwner = donation.getProviderOrganization().getUser().getId().equals(currentUser.getId());
        boolean isAdmin = currentUser.getRole() == RoleName.ROLE_ADMIN;

        if (!isOwner && !isAdmin) {
            throw new UnauthorizedException("You are not authorized to cancel this donation");
        }

        if (donation.getStatus() == DonationStatus.COLLECTED || donation.getStatus() == DonationStatus.DELIVERED) {
            throw new InvalidStatusTransitionException("Cannot cancel a donation that has already been collected or delivered");
        }

        donation.setStatus(DonationStatus.CANCELLED);
        donation = donationRepository.save(donation);

        // If there was an active claim, cancel claim and notify NGO
        Optional<Claim> activeClaim = claimRepository.findByDonationAndStatus(donation, ClaimStatus.ACTIVE);
        if (activeClaim.isPresent()) {
            Claim claim = activeClaim.get();
            claim.setStatus(ClaimStatus.CANCELLED);
            claimRepository.save(claim);

            notificationService.createNotification(
                    claim.getNgoOrganization().getUser(),
                    "Donation Cancelled by Provider",
                    "The donation '" + donation.getFoodName() + "' was cancelled. Reason: " + (reason != null ? reason : "No reason provided."),
                    "DONATION_CANCELLED",
                    "/dashboard/claims"
            );
        }

        auditLogService.log(currentUser.getUsername(), currentUser.getRole().name(),
                "DONATION_CANCEL", "Donation", donation.getId(), "Donation cancelled. Reason: " + reason);

        return mapToResponse(donation);
    }

    @Override
    @Transactional(readOnly = true)
    public DonationResponse getDonationById(Long donationId) {
        Donation donation = donationRepository.findById(donationId)
                .orElseThrow(() -> new ResourceNotFoundException("Donation not found with id: " + donationId));
        return mapToResponse(donation);
    }

    @Override
    @Transactional(readOnly = true)
    public List<DonationResponse> getMyProviderDonations() {
        Long userId = SecurityUtils.getCurrentUserId();
        Organization providerOrg = organizationRepository.findByUserId(userId)
                .orElseThrow(() -> new BadRequestException("Current user is not associated with a provider organization"));

        return donationRepository.findByProviderOrganizationOrderByCreatedAtDesc(providerOrg).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public List<DonationResponse> getAvailableDonations(FoodCategory category, FoodType foodType, String search) {
        checkAndExpireOldDonations();

        String normalizedSearch = (search != null && !search.trim().isEmpty())
                ? search.trim().toLowerCase()
                : null;

        List<Donation> list = donationRepository.findByStatusAndPickupDeadlineAfterOrderByPickupDeadlineAsc(
                DonationStatus.AVAILABLE, LocalDateTime.now());

        return list.stream()
                .filter(d -> category == null || d.getCategory() == category)
                .filter(d -> foodType == null || d.getFoodType() == foodType)
                .filter(d -> {
                    if (normalizedSearch == null) return true;
                    return (d.getFoodName() != null && d.getFoodName().toLowerCase().contains(normalizedSearch))
                            || (d.getPickupAddress() != null && d.getPickupAddress().toLowerCase().contains(normalizedSearch))
                            || (d.getProviderOrganization() != null
                                && d.getProviderOrganization().getName() != null
                                && d.getProviderOrganization().getName().toLowerCase().contains(normalizedSearch));
                })
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<DonationResponse> getPublicDonations() {
        return donationRepository.findByStatusAndPickupDeadlineAfterOrderByPickupDeadlineAsc(
                DonationStatus.AVAILABLE, LocalDateTime.now()).stream()
                .map(this::mapToPublicResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<DonationResponse> getAllDonationsForAdmin() {
        return donationRepository.findAll().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public void checkAndExpireOldDonations() {
        List<Donation> expiredList = donationRepository.findByStatusAndPickupDeadlineBefore(
                DonationStatus.AVAILABLE, LocalDateTime.now());
        for (Donation d : expiredList) {
            d.setStatus(DonationStatus.EXPIRED);
        }
        if (!expiredList.isEmpty()) {
            donationRepository.saveAll(expiredList);
        }
    }

    private DonationResponse mapToResponse(Donation d) {
        DonationResponse res = new DonationResponse();
        res.setId(d.getId());
        res.setProviderOrgId(d.getProviderOrganization().getId());
        res.setProviderOrgName(d.getProviderOrganization().getName());
        res.setProviderContactPhone(d.getProviderOrganization().getContactPhone());
        res.setFoodName(d.getFoodName());
        res.setCategory(d.getCategory());
        res.setFoodType(d.getFoodType());
        res.setQuantity(d.getQuantity());
        res.setUnit(d.getUnit());
        res.setPreparationTime(d.getPreparationTime());
        res.setAvailableFrom(d.getAvailableFrom());
        res.setPickupDeadline(d.getPickupDeadline());
        res.setStorageRequirements(d.getStorageRequirements());
        res.setDescription(d.getDescription());
        res.setImageUrl(d.getImageUrl());
        res.setPickupAddress(d.getPickupAddress());
        res.setLatitude(d.getLatitude());
        res.setLongitude(d.getLongitude());
        res.setStatus(d.getStatus());
        res.setCreatedAt(d.getCreatedAt());
        res.setUpdatedAt(d.getUpdatedAt());

        // Check if there is an active claim
        Optional<Claim> claimOpt = claimRepository.findByDonationAndStatus(d, ClaimStatus.ACTIVE);
        if (claimOpt.isPresent()) {
            Claim claim = claimOpt.get();
            res.setClaimId(claim.getId());
            res.setClaimingNgoId(claim.getNgoOrganization().getId());
            res.setClaimingNgoName(claim.getNgoOrganization().getName());

            // Check if there is an active pickup assignment
            Optional<PickupAssignment> pickupOpt = pickupAssignmentRepository.findByClaim(claim);
            if (pickupOpt.isPresent()) {
                PickupAssignment pickup = pickupOpt.get();
                res.setPickupAssignmentId(pickup.getId());
                res.setAssignedCollectorName(pickup.getCollector().getFullName());
                res.setAssignedCollectorPhone(pickup.getCollector().getPhone());
                res.setPickupStatus(pickup.getStatus().name());
            }
        }

        return res;
    }

    private DonationResponse mapToPublicResponse(Donation d) {
        DonationResponse res = new DonationResponse();
        res.setId(d.getId());
        res.setProviderOrgName(d.getProviderOrganization().getName());
        res.setFoodName(d.getFoodName());
        res.setCategory(d.getCategory());
        res.setFoodType(d.getFoodType());
        res.setQuantity(d.getQuantity());
        res.setUnit(d.getUnit());
        res.setAvailableFrom(d.getAvailableFrom());
        res.setPickupDeadline(d.getPickupDeadline());
        res.setDescription(d.getDescription());
        res.setImageUrl(d.getImageUrl());
        // For public safety, approximate address to city/area
        String[] addressParts = d.getPickupAddress().split(",");
        res.setPickupAddress(addressParts.length > 1 ? addressParts[addressParts.length - 1].trim() : "City Area");
        res.setStatus(d.getStatus());
        return res;
    }
}
