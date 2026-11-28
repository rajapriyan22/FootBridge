package com.foodbridge.repository;

import com.foodbridge.entity.Claim;
import com.foodbridge.entity.PickupAssignment;
import com.foodbridge.entity.User;
import com.foodbridge.enums.PickupStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface PickupAssignmentRepository extends JpaRepository<PickupAssignment, Long> {
    Optional<PickupAssignment> findByClaim(Claim claim);
    List<PickupAssignment> findByCollectorOrderByAssignedAtDesc(User collector);
    List<PickupAssignment> findByCollectorAndStatusOrderByAssignedAtDesc(User collector, PickupStatus status);
    
    @Query("SELECT p FROM PickupAssignment p WHERE p.claim.donation.providerOrganization.id = :providerOrgId ORDER BY p.assignedAt DESC")
    List<PickupAssignment> findByProviderOrgId(@Param("providerOrgId") Long providerOrgId);

    @Query("SELECT p FROM PickupAssignment p WHERE p.claim.ngoOrganization.id = :ngoOrgId ORDER BY p.assignedAt DESC")
    List<PickupAssignment> findByNgoOrgId(@Param("ngoOrgId") Long ngoOrgId);

    long countByStatus(PickupStatus status);
}
