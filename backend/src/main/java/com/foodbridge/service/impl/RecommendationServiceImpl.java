package com.foodbridge.service.impl;

import com.foodbridge.dto.recommendation.NgoMatchRecommendationDto;
import com.foodbridge.entity.Donation;
import com.foodbridge.entity.Organization;
import com.foodbridge.enums.OrgType;
import com.foodbridge.enums.VerificationStatus;
import com.foodbridge.exception.ResourceNotFoundException;
import com.foodbridge.repository.DonationRepository;
import com.foodbridge.repository.OrganizationRepository;
import com.foodbridge.service.RecommendationService;
import com.foodbridge.util.LocationUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class RecommendationServiceImpl implements RecommendationService {

    private final DonationRepository donationRepository;
    private final OrganizationRepository organizationRepository;

    public RecommendationServiceImpl(DonationRepository donationRepository,
                                     OrganizationRepository organizationRepository) {
        this.donationRepository = donationRepository;
        this.organizationRepository = organizationRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public List<NgoMatchRecommendationDto> getRecommendationsForDonation(Long donationId) {
        Donation donation = donationRepository.findById(donationId)
                .orElseThrow(() -> new ResourceNotFoundException("Donation not found with id: " + donationId));

        // Get all verified NGOs
        List<OrgType> ngoTypes = Arrays.asList(OrgType.NGO, OrgType.SHELTER, OrgType.COMMUNITY_KITCHEN);
        List<Organization> verifiedNgos = organizationRepository.findByOrgTypeIn(ngoTypes).stream()
                .filter(org -> org.getVerificationStatus() == VerificationStatus.VERIFIED)
                .collect(Collectors.toList());

        LocalDateTime now = LocalDateTime.now();
        long minutesRemaining = Duration.between(now, donation.getPickupDeadline()).toMinutes();
        if (minutesRemaining <= 0) {
            return new ArrayList<>(); // Deadline passed
        }

        List<NgoMatchRecommendationDto> recommendations = new ArrayList<>();

        for (Organization ngo : verifiedNgos) {
            // Calculate distance
            double distanceKm = LocationUtils.calculateDistanceKm(
                    donation.getLatitude(), donation.getLongitude(),
                    ngo.getLatitude(), ngo.getLongitude()
            );

            // Distance score (closer = higher score, 0-100)
            double distanceScore;
            if (distanceKm <= 2.0) distanceScore = 100.0;
            else if (distanceKm <= 5.0) distanceScore = 85.0;
            else if (distanceKm <= 10.0) distanceScore = 70.0;
            else if (distanceKm <= 20.0) distanceScore = 50.0;
            else if (distanceKm <= 35.0) distanceScore = 30.0;
            else distanceScore = 15.0;

            // Capacity score (capacity vs quantity, 0-100)
            int capacity = ngo.getBeneficiaryCapacity() != null ? ngo.getBeneficiaryCapacity() : 50;
            double capacityScore;
            if (capacity >= donation.getQuantity() * 1.5) capacityScore = 100.0;
            else if (capacity >= donation.getQuantity()) capacityScore = 85.0;
            else if (capacity >= donation.getQuantity() * 0.5) capacityScore = 60.0;
            else capacityScore = 35.0;

            // Urgency score: When time is short (<3 hours), closer distance is heavily prioritized
            double urgencyScore;
            if (minutesRemaining < 120) {
                // High urgency: closer NGOs get higher urgency score
                urgencyScore = distanceScore;
            } else if (minutesRemaining < 360) {
                urgencyScore = 80.0;
            } else {
                urgencyScore = 95.0;
            }

            // Specification formula: Score = 0.4 * DistanceScore + 0.3 * CapacityScore + 0.3 * UrgencyScore
            double totalScore = (0.4 * distanceScore) + (0.3 * capacityScore) + (0.3 * urgencyScore);
            totalScore = Math.round(totalScore * 10.0) / 10.0;

            List<String> reasons = new ArrayList<>();
            if (distanceKm <= 5.0) {
                reasons.add(String.format("Close proximity (%.1f km away)", distanceKm));
            } else {
                reasons.add(String.format("%.1f km transit distance", distanceKm));
            }

            if (capacity >= donation.getQuantity()) {
                reasons.add(String.format("Sufficient beneficiary capacity (%d people)", capacity));
            }

            if (minutesRemaining < 180) {
                reasons.add("Can respond quickly before the pickup deadline");
            } else {
                reasons.add("Safe time window for scheduled pickup");
            }

            NgoMatchRecommendationDto dto = new NgoMatchRecommendationDto();
            dto.setNgoId(ngo.getId());
            dto.setNgoName(ngo.getName());
            dto.setNgoAddress(ngo.getAddress());
            dto.setContactPhone(ngo.getContactPhone());
            dto.setBeneficiaryCapacity(capacity);
            dto.setMatchScore(totalScore);
            dto.setDistanceKm(distanceKm);
            dto.setDistanceScore(distanceScore);
            dto.setCapacityScore(capacityScore);
            dto.setUrgencyScore(urgencyScore);
            dto.setReasons(reasons);

            recommendations.add(dto);
        }

        // Sort descending by match score
        recommendations.sort(Comparator.comparingDouble(NgoMatchRecommendationDto::getMatchScore).reversed());

        return recommendations;
    }
}
