package com.isport.event.dto;

import com.isport.event.entity.EventStatus;
import com.isport.participation.dto.ParticipantInfo;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

/**
 * Un événement tel que lu par le frontend (liste et détail).
 * « mine » = l'utilisateur connecté est l'organisateur ; « participating » = il est inscrit.
 */
public record EventResponse(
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
        long participantsCount,
        int remainingPlaces,
        EventStatus status,
        OrganizerInfo organizer,
        boolean mine,
        boolean participating,
        List<ParticipantInfo> participants
) {

    public record OrganizerInfo(Long id, String username) {
    }
}
