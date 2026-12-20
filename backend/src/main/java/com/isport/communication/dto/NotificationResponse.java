package com.isport.communication.dto;

import com.isport.communication.entity.NotificationType;

import java.time.LocalDateTime;

/** Une notification : readAt = null signifie « non lue ». */
public record NotificationResponse(
        Long id,
        Long eventId,
        NotificationType type,
        String title,
        String body,
        LocalDateTime createdAt,
        LocalDateTime readAt
) {
}
