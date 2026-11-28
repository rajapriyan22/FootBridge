package com.foodbridge.service;

import com.foodbridge.dto.pickup.AssignCollectorRequest;
import com.foodbridge.dto.pickup.ConfirmDeliveryRequest;
import com.foodbridge.dto.pickup.PickupResponse;
import com.foodbridge.dto.pickup.VerifyOtpRequest;
import java.util.List;

public interface PickupService {
    PickupResponse assignCollector(AssignCollectorRequest request);
    PickupResponse acceptAssignment(Long pickupId);
    PickupResponse markInTransit(Long pickupId);
    PickupResponse verifyOtpAndCollect(VerifyOtpRequest request);
    PickupResponse confirmDelivery(ConfirmDeliveryRequest request);
    PickupResponse getPickupById(Long pickupId);
    List<PickupResponse> getMyCollectorPickups();
    List<PickupResponse> getPickupsForMyProvider();
    List<PickupResponse> getPickupsForMyNgo();
    List<PickupResponse> getAllPickupsForAdmin();
}
