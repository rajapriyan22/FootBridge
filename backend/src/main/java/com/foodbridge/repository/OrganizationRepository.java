package com.foodbridge.repository;

import com.foodbridge.entity.Organization;
import com.foodbridge.entity.User;
import com.foodbridge.enums.OrgType;
import com.foodbridge.enums.VerificationStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface OrganizationRepository extends JpaRepository<Organization, Long> {
    Optional<Organization> findByUser(User user);
    Optional<Organization> findByUserId(Long userId);
    List<Organization> findByVerificationStatus(VerificationStatus status);
    List<Organization> findByOrgType(OrgType orgType);
    List<Organization> findByOrgTypeIn(List<OrgType> types);
    long countByOrgTypeIn(List<OrgType> types);
    long countByVerificationStatus(VerificationStatus status);
    long countByOrgTypeInAndVerificationStatus(List<OrgType> types, VerificationStatus status);
}
