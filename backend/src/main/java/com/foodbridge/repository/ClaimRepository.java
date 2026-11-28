package com.foodbridge.repository;

import com.foodbridge.entity.Claim;
import com.foodbridge.entity.Donation;
import com.foodbridge.entity.Organization;
import com.foodbridge.enums.ClaimStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface ClaimRepository extends JpaRepository<Claim, Long> {
    List<Claim> findByNgoOrganizationOrderByClaimedAtDesc(Organization ngoOrganization);
    List<Claim> findByNgoOrganizationAndStatusOrderByClaimedAtDesc(Organization ngoOrganization, ClaimStatus status);
    Optional<Claim> findByDonationAndStatus(Donation donation, ClaimStatus status);
    List<Claim> findByDonation(Donation donation);
    boolean existsByDonationAndStatus(Donation donation, ClaimStatus status);
    long countByStatus(ClaimStatus status);
}
