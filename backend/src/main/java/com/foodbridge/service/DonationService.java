package com.foodbridge.service;

import com.foodbridge.dto.donation.CreateDonationRequest;
import com.foodbridge.dto.donation.DonationResponse;
import com.foodbridge.dto.donation.UpdateDonationRequest;
import com.foodbridge.enums.FoodCategory;
import com.foodbridge.enums.FoodType;

import java.util.List;

public interface DonationService {
    DonationResponse createDonation(CreateDonationRequest request);
    DonationResponse updateDonation(Long donationId, UpdateDonationRequest request);
    DonationResponse cancelDonation(Long donationId, String reason);
    DonationResponse getDonationById(Long donationId);
    List<DonationResponse> getMyProviderDonations();
    List<DonationResponse> getAvailableDonations(FoodCategory category, FoodType foodType, String search);
    List<DonationResponse> getPublicDonations();
    List<DonationResponse> getAllDonationsForAdmin();
    void checkAndExpireOldDonations();
}
