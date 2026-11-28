package com.foodbridge.service.impl;

import com.foodbridge.dto.impact.ImpactMetricsDto;
import com.foodbridge.entity.Donation;
import com.foodbridge.enums.DonationStatus;
import com.foodbridge.enums.OrgType;
import com.foodbridge.enums.PickupStatus;
import com.foodbridge.enums.QuantityUnit;
import com.foodbridge.repository.DonationRepository;
import com.foodbridge.repository.OrganizationRepository;
import com.foodbridge.repository.PickupAssignmentRepository;
import com.foodbridge.service.ImpactService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Service
public class ImpactServiceImpl implements ImpactService {

    private final DonationRepository donationRepository;
    private final OrganizationRepository organizationRepository;
    private final PickupAssignmentRepository pickupAssignmentRepository;

    public ImpactServiceImpl(DonationRepository donationRepository,
                             OrganizationRepository organizationRepository,
                             PickupAssignmentRepository pickupAssignmentRepository) {
        this.donationRepository = donationRepository;
        this.organizationRepository = organizationRepository;
        this.pickupAssignmentRepository = pickupAssignmentRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public ImpactMetricsDto getImpactMetrics() {
        List<Donation> allDonations = donationRepository.findAll();
        long totalPosted = allDonations.size();

        double totalKgPosted = 0.0;
        double totalKgDelivered = 0.0;
        long deliveredCount = 0;
        long failedOrCancelledCount = 0;

        Map<String, Double> categoryMap = new HashMap<>();

        for (Donation d : allDonations) {
            double normalizedKg = normalizeToKg(d.getQuantity(), d.getUnit());
            totalKgPosted += normalizedKg;

            if (d.getStatus() == DonationStatus.DELIVERED) {
                deliveredCount++;
                totalKgDelivered += normalizedKg;
                categoryMap.merge(d.getCategory().name(), normalizedKg, Double::sum);
            } else if (d.getStatus() == DonationStatus.CANCELLED || d.getStatus() == DonationStatus.PICKUP_FAILED || d.getStatus() == DonationStatus.EXPIRED) {
                failedOrCancelledCount++;
            }
        }

        // Providers and NGOs counts
        List<OrgType> providerTypes = Arrays.asList(
                OrgType.RESTAURANT, OrgType.HOTEL, OrgType.HOSTEL, OrgType.BAKERY,
                OrgType.CAFETERIA, OrgType.CATERER, OrgType.EVENT_ORGANIZER);
        List<OrgType> ngoTypes = Arrays.asList(OrgType.NGO, OrgType.SHELTER, OrgType.COMMUNITY_KITCHEN);

        long totalProviders = organizationRepository.countByOrgTypeIn(providerTypes);
        long totalNgos = organizationRepository.countByOrgTypeIn(ngoTypes);
        long completedPickups = pickupAssignmentRepository.countByStatus(PickupStatus.DELIVERED);

        // Success rate = delivered / (delivered + failed + cancelled)
        long totalConcluded = deliveredCount + failedOrCancelledCount;
        double successRate = totalConcluded > 0 ? (double) deliveredCount / totalConcluded * 100.0 : 100.0;
        successRate = Math.round(successRate * 10.0) / 10.0;

        // Conversion: 1 meal is roughly 0.4 kg of surplus food
        long totalMeals = Math.round(totalKgDelivered / 0.4);

        // Environmental impact: ~2.5 kg CO2 avoided per kg surplus food diverted from landfill
        double co2Saved = Math.round(totalKgDelivered * 2.5 * 10.0) / 10.0;

        ImpactMetricsDto dto = new ImpactMetricsDto();
        dto.setTotalKgDonated(Math.round(totalKgPosted * 10.0) / 10.0);
        dto.setTotalKgDelivered(Math.round(totalKgDelivered * 10.0) / 10.0);
        dto.setTotalMealsRescued(totalMeals);
        dto.setTotalDonationsPosted(totalPosted);
        dto.setTotalDonationsDelivered(deliveredCount);
        dto.setTotalProvidersConnected(totalProviders);
        dto.setTotalNgosConnected(totalNgos);
        dto.setTotalPickupsCompleted(completedPickups);
        dto.setDeliverySuccessRate(successRate);
        dto.setCo2EmissionsSavedKg(co2Saved);
        dto.setDistributionByCategory(categoryMap);
        dto.setLiveCalculated(true);

        return dto;
    }

    private double normalizeToKg(Double quantity, QuantityUnit unit) {
        if (quantity == null || quantity <= 0) return 0.0;
        if (unit == null) return quantity;

        switch (unit) {
            case KG:
                return quantity;
            case LITERS:
                return quantity; // 1 liter ~ 1 kg approx for liquid/soup
            case SERVINGS:
                return quantity * 0.4; // 1 serving ~ 0.4 kg
            case PACKETS:
                return quantity * 0.5; // 1 packet ~ 0.5 kg
            default:
                return quantity;
        }
    }
}
