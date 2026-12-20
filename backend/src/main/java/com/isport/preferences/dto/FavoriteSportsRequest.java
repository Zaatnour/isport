package com.isport.preferences.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.List;

/** Corps de PUT /api/preferences/favorite-sports : { "sports": ["Football", ...] } (liste vide autorisée). */
public record FavoriteSportsRequest(
        @NotNull(message = "La liste de sports est obligatoire")
        @Size(max = 30, message = "Trop de sports sélectionnés")
        List<String> sports
) {
}
