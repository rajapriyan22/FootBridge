package com.foodbridge.controller;

import com.foodbridge.dto.collector.CollectorAffiliationRequest;
import com.foodbridge.dto.collector.CollectorProfileResponse;
import com.foodbridge.dto.collector.CollectorReviewRequest;
import com.foodbridge.dto.common.ApiResponse;
import com.foodbridge.service.CollectorService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/collectors")
public class CollectorController {

    private final CollectorService collectorService;

    public CollectorController(CollectorService collectorService) {
        this.collectorService = collectorService;
    }

    @GetMapping("/me")
    @PreAuthorize("hasAuthority('ROLE_COLLECTOR')")
    public ResponseEntity<ApiResponse<CollectorProfileResponse>> getMyProfile() {
        CollectorProfileResponse res = collectorService.getMyProfile();
        return ResponseEntity.ok(ApiResponse.success(res));
    }

    @PostMapping("/request-affiliation")
    @PreAuthorize("hasAuthority('ROLE_COLLECTOR')")
    public ResponseEntity<ApiResponse<CollectorProfileResponse>> requestAffiliation(
            @Valid @RequestBody CollectorAffiliationRequest request) {
        CollectorProfileResponse res = collectorService.requestAffiliation(request);
        return ResponseEntity.ok(ApiResponse.success("Affiliation request submitted", res));
    }

    @GetMapping("/my-ngo-collectors")
    @PreAuthorize("hasAuthority('ROLE_NGO')")
    public ResponseEntity<ApiResponse<List<CollectorProfileResponse>>> getMyNgoCollectors() {
        List<CollectorProfileResponse> list = collectorService.getCollectorsForMyNgo();
        return ResponseEntity.ok(ApiResponse.success(list));
    }

    @GetMapping("/my-ngo-approved-collectors")
    @PreAuthorize("hasAuthority('ROLE_NGO')")
    public ResponseEntity<ApiResponse<List<CollectorProfileResponse>>> getApprovedCollectorsForMyNgo() {
        List<CollectorProfileResponse> list = collectorService.getApprovedCollectorsForMyNgo();
        return ResponseEntity.ok(ApiResponse.success(list));
    }

    @PostMapping("/review")
    @PreAuthorize("hasAuthority('ROLE_NGO') or hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<ApiResponse<CollectorProfileResponse>> reviewCollector(
            @Valid @RequestBody CollectorReviewRequest request) {
        CollectorProfileResponse res = collectorService.reviewCollector(request);
        return ResponseEntity.ok(ApiResponse.success("Collector review updated", res));
    }
}
