package com.isport.preferences.controller;

import com.isport.event.service.SportService;
import com.isport.common.security.AuthenticatedUser;
import com.isport.preferences.dto.FavoriteSportsRequest;
import com.isport.preferences.service.PreferencesService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/preferences/favorite-sports")
@RequiredArgsConstructor
public class PreferencesController {

    private final PreferencesService preferencesService;
    private final SportService sportService;

    /** Tous les sports disponibles (table sports). */
    @GetMapping("/options")
    public List<String> options() {
        return sportService.allNames();
    }

    @GetMapping
    public List<String> get(@AuthenticationPrincipal AuthenticatedUser user) {
        return preferencesService.getFavoriteSports(user.id());
    }

    @PutMapping
    public List<String> save(@Valid @RequestBody FavoriteSportsRequest request,
                             @AuthenticationPrincipal AuthenticatedUser user) {
        return preferencesService.saveFavoriteSports(user.id(), request.sports());
    }
}
