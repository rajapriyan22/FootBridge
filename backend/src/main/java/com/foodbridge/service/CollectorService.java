package com.foodbridge.service;

import com.foodbridge.dto.collector.CollectorAffiliationRequest;
import com.foodbridge.dto.collector.CollectorProfileResponse;
import com.foodbridge.dto.collector.CollectorReviewRequest;
import java.util.List;

public interface CollectorService {
    CollectorProfileResponse getMyProfile();
    CollectorProfileResponse requestAffiliation(CollectorAffiliationRequest request);
    List<CollectorProfileResponse> getCollectorsForMyNgo();
    List<CollectorProfileResponse> getApprovedCollectorsForMyNgo();
    List<CollectorProfileResponse> getCollectorsForNgo(Long ngoId);
    List<CollectorProfileResponse> getAllPendingCollectorsForAdmin();
    CollectorProfileResponse reviewCollector(CollectorReviewRequest request);
}
