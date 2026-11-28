package com.foodbridge.repository;

import com.foodbridge.entity.Notification;
import com.foodbridge.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface NotificationRepository extends JpaRepository<Notification, Long> {
    List<Notification> findByRecipientUserOrderByCreatedAtDesc(User recipientUser);
    List<Notification> findByRecipientUserIdOrderByCreatedAtDesc(Long userId);
    long countByRecipientUserAndIsReadFalse(User recipientUser);
    long countByRecipientUserIdAndIsReadFalse(Long userId);
}
