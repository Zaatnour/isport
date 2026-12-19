package com.isport.event.dto;

/** Réponse de GET /api/events/recent (page d'accueil, publique). */
public record RecentEventResponse(Long id, String title) {
}
