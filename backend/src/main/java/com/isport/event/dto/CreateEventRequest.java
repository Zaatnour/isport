package com.isport.event.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;
import java.time.LocalTime;

/** Corps de POST /api/events (mêmes champs que le formulaire du frontend ; location est facultatif). */
public record CreateEventRequest(

        @NotBlank(message = "Le titre est obligatoire")
        @Size(max = 120, message = "Le titre est trop long (120 caractères maximum)")
        String title,

        @NotBlank(message = "Choisissez un sport")
        String sport,

        @NotNull(message = "Choisissez une date")
        LocalDate date,

        @NotNull(message = "Choisissez une heure")
        LocalTime time,

        @NotBlank(message = "Indiquez le nom du lieu")
        @Size(max = 255, message = "Le lieu est trop long")
        String location,

        @NotNull(message = "La latitude est obligatoire")
        @DecimalMin(value = "-90.0", message = "Latitude invalide")
        @DecimalMax(value = "90.0", message = "Latitude invalide")
        Double latitude,

        @NotNull(message = "La longitude est obligatoire")
        @DecimalMin(value = "-180.0", message = "Longitude invalide")
        @DecimalMax(value = "180.0", message = "Longitude invalide")
        Double longitude,

        @NotNull(message = "Indiquez le nombre maximum de participants")
        @Min(value = 2, message = "Entrez un nombre entier d'au moins 2")
        @Max(value = 1000, message = "Nombre maximum de participants trop élevé")
        Integer maxParticipants,

        @Size(max = 2000, message = "La description est trop longue")
        String description
) {
}
