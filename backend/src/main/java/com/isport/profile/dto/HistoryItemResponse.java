package com.isport.profile.dto;

import com.isport.event.dto.EventResponse;
import com.isport.event.entity.EventStatus;

import java.time.LocalDate;
import java.time.LocalTime;

/**
 * Un événement de l'historique : créé (role ORGANIZER) ou rejoint (role PARTICIPANT).
 * participationStatus vaut JOINED ou LEFT pour un participant, et null pour un organisateur.
 */
public record HistoryItemResponse(
        Long id,
        String title,
        String sport,
        String description,
        LocalDate date,
        LocalTime time,
        String location,
        Double latitude,
        Double longitude,
        Integer maxParticipants,
        EventStatus status,
        EventResponse.OrganizerInfo organizer,
        String role,
        String participationStatus
) {
}
