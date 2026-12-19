package com.isport.event.controller;

import com.isport.common.security.AuthenticatedUser;
import com.isport.event.dto.CreateEventRequest;
import com.isport.event.dto.EventResponse;
import com.isport.event.dto.RecentEventResponse;
import com.isport.event.service.EventService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/events")
@RequiredArgsConstructor
public class EventController {

    private final EventService eventService;

    @GetMapping
    public List<EventResponse> list(@AuthenticationPrincipal AuthenticatedUser user) {
        return eventService.listUpcoming(user.id());
    }

    /** Public (voir SecurityConfig) : pas d'utilisateur connecté nécessaire. */
    @GetMapping("/recent")
    public List<RecentEventResponse> recent(@RequestParam(defaultValue = "4") int limit) {
        return eventService.recent(limit);
    }

    @GetMapping("/{id}")
    public EventResponse detail(@PathVariable Long id, @AuthenticationPrincipal AuthenticatedUser user) {
        return eventService.getDetail(id, user.id());
    }

    @PostMapping
    public ResponseEntity<EventResponse> create(@Valid @RequestBody CreateEventRequest request,
                                                @AuthenticationPrincipal AuthenticatedUser user) {
        return ResponseEntity.status(HttpStatus.CREATED).body(eventService.create(user.id(), request));
    }

    @PatchMapping("/{id}/cancel")
    public EventResponse cancel(@PathVariable Long id, @AuthenticationPrincipal AuthenticatedUser user) {
        return eventService.cancel(id, user.id());
    }
}
