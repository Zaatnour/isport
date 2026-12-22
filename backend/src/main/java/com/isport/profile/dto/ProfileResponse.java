package com.isport.profile.dto;

import java.time.LocalDateTime;

/** Réponse de GET /api/profile/me. */
public record ProfileResponse(
        Long id,
        String username,
        String email,
        String bio,
        String photoUrl,
        LocalDateTime createdAt,
        long createdEventsCount,
        long joinedEventsCount
) {
}
