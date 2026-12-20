package com.isport.participation.dto;

import com.isport.participation.entity.ParticipationStatus;

/** Réponse de POST /api/participations/{id}/join et /leave. */
public record ParticipationResponse(Long eventId, ParticipationStatus status) {
}
