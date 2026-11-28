package com.foodbridge.service;

import com.foodbridge.dto.recommendation.NgoMatchRecommendationDto;
import java.util.List;

public interface RecommendationService {
    List<NgoMatchRecommendationDto> getRecommendationsForDonation(Long donationId);
}
