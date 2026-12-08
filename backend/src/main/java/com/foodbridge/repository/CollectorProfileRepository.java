package com.foodbridge.repository;

import com.foodbridge.entity.CollectorProfile;
import com.foodbridge.entity.Organization;
import com.foodbridge.entity.User;
import com.foodbridge.enums.CollectorStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface CollectorProfileRepository extends JpaRepository<CollectorProfile, Long> {
    Optional<CollectorProfile> findByUser(User user);
    Optional<CollectorProfile> findByUserId(Long userId);
    List<CollectorProfile> findByOrganization(Organization organization);
    List<CollectorProfile> findByOrganizationAndStatus(Organization organization, CollectorStatus status);
    List<CollectorProfile> findByOrganizationAndStatusIn(Organization organization, List<CollectorStatus> statuses);
    List<CollectorProfile> findByStatus(CollectorStatus status);
    long countByStatus(CollectorStatus status);
}
