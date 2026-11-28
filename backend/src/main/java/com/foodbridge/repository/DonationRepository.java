package com.foodbridge.repository;

import com.foodbridge.entity.Donation;
import com.foodbridge.entity.Organization;
import com.foodbridge.enums.DonationStatus;
import com.foodbridge.enums.FoodCategory;
import com.foodbridge.enums.FoodType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface DonationRepository extends JpaRepository<Donation, Long> {
    List<Donation> findByProviderOrganizationOrderByCreatedAtDesc(Organization providerOrganization);
    List<Donation> findByStatusOrderByCreatedAtDesc(DonationStatus status);
    List<Donation> findByStatusAndPickupDeadlineAfterOrderByPickupDeadlineAsc(DonationStatus status, LocalDateTime now);

    @Query("SELECT d FROM Donation d WHERE d.status = :status " +
           "AND (:category IS NULL OR d.category = :category) " +
           "AND (:foodType IS NULL OR d.foodType = :foodType) " +
           "AND (:searchTerm IS NULL OR LOWER(d.foodName) LIKE LOWER(CONCAT('%', :searchTerm, '%')) " +
           "     OR LOWER(d.pickupAddress) LIKE LOWER(CONCAT('%', :searchTerm, '%')) " +
           "     OR LOWER(d.providerOrganization.name) LIKE LOWER(CONCAT('%', :searchTerm, '%'))) " +
           "ORDER BY d.pickupDeadline ASC")
    List<Donation> searchAvailableDonations(
            @Param("status") DonationStatus status,
            @Param("category") FoodCategory category,
            @Param("foodType") FoodType foodType,
            @Param("searchTerm") String searchTerm
    );

    long countByStatus(DonationStatus status);

    @Query("SELECT COALESCE(SUM(d.quantity), 0) FROM Donation d")
    Double sumTotalQuantity();

    @Query("SELECT COALESCE(SUM(d.quantity), 0) FROM Donation d WHERE d.status = :status")
    Double sumQuantityByStatus(@Param("status") DonationStatus status);

    List<Donation> findByStatusAndPickupDeadlineBefore(DonationStatus status, LocalDateTime now);
}
