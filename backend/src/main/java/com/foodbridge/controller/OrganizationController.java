package com.foodbridge.controller;

import com.foodbridge.dto.common.ApiResponse;
import com.foodbridge.dto.organization.OrganizationResponse;
import com.foodbridge.dto.organization.UpdateOrgRequest;
import com.foodbridge.service.OrganizationService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/organizations")
public class OrganizationController {

    private final OrganizationService organizationService;

    public OrganizationController(OrganizationService organizationService) {
        this.organizationService = organizationService;
    }

    @GetMapping("/me")
    public ResponseEntity<ApiResponse<OrganizationResponse>> getMyOrganization() {
        OrganizationResponse res = organizationService.getMyOrganization();
        return ResponseEntity.ok(ApiResponse.success(res));
    }

    @PutMapping("/me")
    public ResponseEntity<ApiResponse<OrganizationResponse>> updateMyOrganization(@RequestBody UpdateOrgRequest request) {
        OrganizationResponse res = organizationService.updateOrganization(request);
        return ResponseEntity.ok(ApiResponse.success("Organization updated successfully", res));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<OrganizationResponse>> getOrganizationById(@PathVariable Long id) {
        OrganizationResponse res = organizationService.getOrganizationById(id);
        return ResponseEntity.ok(ApiResponse.success(res));
    }

    @GetMapping("/public-ngos")
    public ResponseEntity<ApiResponse<List<OrganizationResponse>>> getPublicNgos() {
        List<OrganizationResponse> list = organizationService.getAllNgosForPublic();
        return ResponseEntity.ok(ApiResponse.success(list));
    }
}
