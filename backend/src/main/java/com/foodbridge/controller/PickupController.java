package com.foodbridge.controller;

import com.foodbridge.dto.common.ApiResponse;
import com.foodbridge.dto.pickup.AssignCollectorRequest;
import com.foodbridge.dto.pickup.ConfirmDeliveryRequest;
import com.foodbridge.dto.pickup.PickupResponse;
import com.foodbridge.dto.pickup.VerifyOtpRequest;
import com.foodbridge.service.PickupService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/pickups")
public class PickupController {

    private final PickupService pickupService;

    public PickupController(PickupService pickupService) {
        this.pickupService = pickupService;
    }

    @PostMapping("/assign")
    @PreAuthorize("hasAuthority('ROLE_NGO') or hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<ApiResponse<PickupResponse>> assignCollector(@Valid @RequestBody AssignCollectorRequest request) {
        PickupResponse response = pickupService.assignCollector(request);
        return ResponseEntity.ok(ApiResponse.success("Collector assigned successfully", response));
    }

    @PostMapping("/{id}/accept")
    @PreAuthorize("hasAuthority('ROLE_COLLECTOR') or hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<ApiResponse<PickupResponse>> acceptAssignment(@PathVariable Long id) {
        PickupResponse response = pickupService.acceptAssignment(id);
        return ResponseEntity.ok(ApiResponse.success("Assignment accepted", response));
    }

    @PostMapping("/{id}/in-transit")
    @PreAuthorize("hasAuthority('ROLE_COLLECTOR') or hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<ApiResponse<PickupResponse>> markInTransit(@PathVariable Long id) {
        PickupResponse response = pickupService.markInTransit(id);
        return ResponseEntity.ok(ApiResponse.success("Status updated to in-transit", response));
    }

    @PostMapping("/verify-otp")
    public ResponseEntity<ApiResponse<PickupResponse>> verifyOtpAndCollect(@Valid @RequestBody VerifyOtpRequest request) {
        PickupResponse response = pickupService.verifyOtpAndCollect(request);
        return ResponseEntity.ok(ApiResponse.success("Pickup OTP verified successfully. Handover complete!", response));
    }

    @PostMapping("/confirm-delivery")
    public ResponseEntity<ApiResponse<PickupResponse>> confirmDelivery(@Valid @RequestBody ConfirmDeliveryRequest request) {
        PickupResponse response = pickupService.confirmDelivery(request);
        return ResponseEntity.ok(ApiResponse.success("Food delivery confirmed successfully! Thank you for reducing food waste.", response));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<PickupResponse>> getPickupById(@PathVariable Long id) {
        PickupResponse response = pickupService.getPickupById(id);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @GetMapping("/my-tasks")
    @PreAuthorize("hasAuthority('ROLE_COLLECTOR')")
    public ResponseEntity<ApiResponse<List<PickupResponse>>> getMyCollectorTasks() {
        List<PickupResponse> list = pickupService.getMyCollectorPickups();
        return ResponseEntity.ok(ApiResponse.success(list));
    }

    @GetMapping("/provider-pickups")
    @PreAuthorize("hasAuthority('ROLE_PROVIDER')")
    public ResponseEntity<ApiResponse<List<PickupResponse>>> getProviderPickups() {
        List<PickupResponse> list = pickupService.getPickupsForMyProvider();
        return ResponseEntity.ok(ApiResponse.success(list));
    }

    @GetMapping("/ngo-pickups")
    @PreAuthorize("hasAuthority('ROLE_NGO')")
    public ResponseEntity<ApiResponse<List<PickupResponse>>> getNgoPickups() {
        List<PickupResponse> list = pickupService.getPickupsForMyNgo();
        return ResponseEntity.ok(ApiResponse.success(list));
    }
}
