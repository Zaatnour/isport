package com.isport.participation.dto;

import com.isport.event.entity.Event;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;

/** Événement résumé pour « Mes participations » et « À découvrir » : { id, title, sport, date, time, location, description }. */
public record EventSummary(
        Long id,
        String title,
        String sport,
        LocalDate date,
        String time,
        String location,
        String description
) {

    private static final DateTimeFormatter HOUR_MINUTE = DateTimeFormatter.ofPattern("HH:mm");

    public static EventSummary from(Event e) {
        return new EventSummary(
                e.getId(),
                e.getTitle(),
                e.getSport().getName(),
                e.getEventDate(),
                e.getEventTime().format(HOUR_MINUTE),
                e.getLocation(),
                e.getDescription());
    }
}
