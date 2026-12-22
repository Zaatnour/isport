package com.isport.participation.controller;

import com.isport.common.security.AuthenticatedUser;
import com.isport.participation.dto.EventSummary;
import com.isport.participation.dto.ParticipationResponse;
import com.isport.participation.service.ParticipationService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/participations")
@RequiredArgsConstructor
public class ParticipationController {

    private final ParticipationService participationService;

    @PostMapping("/{eventId}/join")
    public ParticipationResponse join(@PathVariable Long eventId, @AuthenticationPrincipal AuthenticatedUser user) {
        return participationService.join(eventId, user.id());
    }

    @PostMapping("/{eventId}/leave")
    public ParticipationResponse leave(@PathVariable Long eventId, @AuthenticationPrincipal AuthenticatedUser user) {
        return participationService.leave(eventId, user.id());
    }

    @GetMapping("/me")
    public List<EventSummary> mine(@AuthenticationPrincipal AuthenticatedUser user) {
        return participationService.myUpcoming(user.id());
    }

    @GetMapping("/discover")
    public List<EventSummary> discover(@AuthenticationPrincipal AuthenticatedUser user) {
        return participationService.discover(user.id());
    }
}
