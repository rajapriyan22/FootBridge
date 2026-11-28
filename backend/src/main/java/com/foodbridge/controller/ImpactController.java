package com.foodbridge.controller;

import com.foodbridge.dto.common.ApiResponse;
import com.foodbridge.dto.impact.ImpactMetricsDto;
import com.foodbridge.service.ImpactService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/impact")
public class ImpactController {

    private final ImpactService impactService;

    public ImpactController(ImpactService impactService) {
        this.impactService = impactService;
    }

    @GetMapping("/public")
    public ResponseEntity<ApiResponse<ImpactMetricsDto>> getPublicImpactMetrics() {
        ImpactMetricsDto metrics = impactService.getImpactMetrics();
        return ResponseEntity.ok(ApiResponse.success(metrics));
    }
}
