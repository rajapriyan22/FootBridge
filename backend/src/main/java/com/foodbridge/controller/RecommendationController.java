package com.foodbridge.controller;

import com.foodbridge.dto.common.ApiResponse;
import com.foodbridge.dto.recommendation.NgoMatchRecommendationDto;
import com.foodbridge.service.RecommendationService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/recommendations")
public class RecommendationController {

    private final RecommendationService recommendationService;

    public RecommendationController(RecommendationService recommendationService) {
        this.recommendationService = recommendationService;
    }

    @GetMapping("/donations/{donationId}")
    public ResponseEntity<ApiResponse<List<NgoMatchRecommendationDto>>> getRecommendations(
            @PathVariable Long donationId) {
        List<NgoMatchRecommendationDto> list = recommendationService.getRecommendationsForDonation(donationId);
        return ResponseEntity.ok(ApiResponse.success(list));
    }
}
