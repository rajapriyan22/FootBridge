package com.foodbridge.service;

import com.foodbridge.dto.notification.NotificationDto;
import com.foodbridge.entity.User;
import java.util.List;

public interface NotificationService {
    void createNotification(User recipient, String title, String message, String type, String linkUrl);
    List<NotificationDto> getUserNotifications(Long userId);
    void markAsRead(Long notificationId, Long userId);
    void markAllAsRead(Long userId);
    long getUnreadCount(Long userId);
}
