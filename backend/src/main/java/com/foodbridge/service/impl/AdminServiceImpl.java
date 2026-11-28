package com.foodbridge.service.impl;

import com.foodbridge.dto.admin.AdminDashboardStatsDto;
import com.foodbridge.dto.admin.UserManageRequest;
import com.foodbridge.dto.auth.UserSummaryDto;
import com.foodbridge.entity.AuditLog;
import com.foodbridge.entity.User;
import com.foodbridge.enums.*;
import com.foodbridge.exception.BadRequestException;
import com.foodbridge.exception.ResourceNotFoundException;
import com.foodbridge.repository.*;
import com.foodbridge.security.SecurityUtils;
import com.foodbridge.service.AdminService;
import com.foodbridge.service.AuditLogService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class AdminServiceImpl implements AdminService {

    private final UserRepository userRepository;
    private final OrganizationRepository organizationRepository;
    private final CollectorProfileRepository collectorProfileRepository;
    private final DonationRepository donationRepository;
    private final ClaimRepository claimRepository;
    private final PickupAssignmentRepository pickupAssignmentRepository;
    private final AuditLogRepository auditLogRepository;
    private final AuditLogService auditLogService;

    public AdminServiceImpl(UserRepository userRepository,
                            OrganizationRepository organizationRepository,
                            CollectorProfileRepository collectorProfileRepository,
                            DonationRepository donationRepository,
                            ClaimRepository claimRepository,
                            PickupAssignmentRepository pickupAssignmentRepository,
                            AuditLogRepository auditLogRepository,
                            AuditLogService auditLogService) {
        this.userRepository = userRepository;
        this.organizationRepository = organizationRepository;
        this.collectorProfileRepository = collectorProfileRepository;
        this.donationRepository = donationRepository;
        this.claimRepository = claimRepository;
        this.pickupAssignmentRepository = pickupAssignmentRepository;
        this.auditLogRepository = auditLogRepository;
        this.auditLogService = auditLogService;
    }

    @Override
    @Transactional(readOnly = true)
    public AdminDashboardStatsDto getDashboardStats() {
        AdminDashboardStatsDto dto = new AdminDashboardStatsDto();

        dto.setTotalUsers(userRepository.count());

        List<OrgType> providerTypes = Arrays.asList(
                OrgType.RESTAURANT, OrgType.HOTEL, OrgType.HOSTEL, OrgType.BAKERY,
                OrgType.CAFETERIA, OrgType.CATERER, OrgType.EVENT_ORGANIZER);
        List<OrgType> ngoTypes = Arrays.asList(OrgType.NGO, OrgType.SHELTER, OrgType.COMMUNITY_KITCHEN);

        dto.setTotalProviders(organizationRepository.countByOrgTypeIn(providerTypes));
        dto.setTotalNgos(organizationRepository.countByOrgTypeIn(ngoTypes));
        dto.setPendingNgoVerifications(organizationRepository.countByOrgTypeInAndVerificationStatus(ngoTypes, VerificationStatus.PENDING_VERIFICATION));
        dto.setVerifiedNgos(organizationRepository.countByOrgTypeInAndVerificationStatus(ngoTypes, VerificationStatus.VERIFIED));

        dto.setPendingCollectorVerifications(collectorProfileRepository.countByStatus(CollectorStatus.PENDING));
        dto.setVerifiedCollectors(collectorProfileRepository.countByStatus(CollectorStatus.APPROVED) + collectorProfileRepository.countByStatus(CollectorStatus.VERIFIED));

        dto.setTotalDonations(donationRepository.count());
        dto.setAvailableDonations(donationRepository.countByStatus(DonationStatus.AVAILABLE));
        dto.setClaimedDonations(donationRepository.countByStatus(DonationStatus.CLAIMED) + donationRepository.countByStatus(DonationStatus.PICKUP_ASSIGNED));
        dto.setCompletedDonations(donationRepository.countByStatus(DonationStatus.DELIVERED));
        dto.setExpiredDonations(donationRepository.countByStatus(DonationStatus.EXPIRED));
        dto.setCancelledDonations(donationRepository.countByStatus(DonationStatus.CANCELLED));

        Double totalDonated = donationRepository.sumTotalQuantity();
        Double totalDelivered = donationRepository.sumQuantityByStatus(DonationStatus.DELIVERED);

        dto.setTotalQuantityDonated(totalDonated != null ? Math.round(totalDonated * 10.0) / 10.0 : 0.0);
        dto.setTotalQuantityDelivered(totalDelivered != null ? Math.round(totalDelivered * 10.0) / 10.0 : 0.0);

        long totalResolved = dto.getCompletedDonations() + dto.getCancelledDonations() + dto.getExpiredDonations();
        double successRate = totalResolved > 0 ? (double) dto.getCompletedDonations() / totalResolved * 100.0 : 100.0;
        dto.setDeliverySuccessRate(Math.round(successRate * 10.0) / 10.0);

        return dto;
    }

    @Override
    @Transactional(readOnly = true)
    public List<UserSummaryDto> getAllUsers() {
        return userRepository.findAll().stream().map(user -> {
            UserSummaryDto dto = new UserSummaryDto();
            dto.setId(user.getId());
            dto.setEmail(user.getEmail());
            dto.setFullName(user.getFullName());
            dto.setPhone(user.getPhone());
            dto.setRole(user.getRole());
            dto.setActive(user.isActive());
            dto.setCreatedAt(user.getCreatedAt());
            return dto;
        }).collect(Collectors.toList());
    }

    @Override
    @Transactional
    public UserSummaryDto updateUserStatus(UserManageRequest request) {
        User user = userRepository.findById(request.getUserId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + request.getUserId()));

        if (user.getRole() == RoleName.ROLE_ADMIN) {
            throw new BadRequestException("Cannot alter status of administrator accounts");
        }

        user.setActive(request.isActive());
        user = userRepository.save(user);

        auditLogService.log(SecurityUtils.getCurrentUserEmail(), RoleName.ROLE_ADMIN.name(),
                "USER_STATUS_CHANGE", "User", user.getId(),
                "Active status set to " + request.isActive() + ". Reason: " + request.getReason());

        UserSummaryDto dto = new UserSummaryDto();
        dto.setId(user.getId());
        dto.setEmail(user.getEmail());
        dto.setFullName(user.getFullName());
        dto.setPhone(user.getPhone());
        dto.setRole(user.getRole());
        dto.setActive(user.isActive());
        dto.setCreatedAt(user.getCreatedAt());
        return dto;
    }

    @Override
    @Transactional(readOnly = true)
    public List<AuditLog> getAuditLogs() {
        return auditLogRepository.findTop50ByOrderByTimestampDesc();
    }
}
