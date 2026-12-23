package com.isport.participation.service;

import com.isport.auth.entity.User;
import com.isport.common.exception.ApiException;
import com.isport.event.entity.Event;
import com.isport.event.entity.EventStatus;
import com.isport.participation.dto.EventSummary;
import com.isport.participation.dto.ParticipationResponse;
import com.isport.participation.entity.ActivityAction;
import com.isport.participation.entity.Participation;
import com.isport.participation.entity.ParticipationStatus;
import com.isport.participation.repository.ParticipationRepository;
import jakarta.persistence.EntityManager;
import jakarta.persistence.LockModeType;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class ParticipationService {

    private final ParticipationRepository participationRepository;
    private final ParticipationQueryService participationQueryService;
    private final ActivityLogService activityLogService;
    private final EntityManager entityManager;

    /** US-12 : rejoindre tant qu'il reste des places. */
    @Transactional
    public ParticipationResponse join(Long eventId, Long userId) {
        // Verrou sur l'événement : deux personnes ne peuvent pas prendre la dernière place en même temps.
        Event event = entityManager.find(Event.class, eventId, LockModeType.PESSIMISTIC_WRITE);
        if (event == null) {
            throw new ApiException(HttpStatus.NOT_FOUND, "EVENT_NOT_FOUND");
        }
        if (event.getOrganizer().getId().equals(userId)) {
            throw new ApiException(HttpStatus.CONFLICT, "ALREADY_ORGANIZER");
        }
        ensureOpen(event);

        Participation existing = participationRepository.findByEventIdAndUserId(eventId, userId).orElse(null);
        if (existing != null && existing.getStatus() == ParticipationStatus.JOINED) {
            throw new ApiException(HttpStatus.CONFLICT, "ALREADY_REGISTERED");
        }

        long taken = participationRepository.countByEventIdAndStatus(eventId, ParticipationStatus.JOINED);
        if (taken + 1 >= event.getMaxParticipants()) { // +1 : organisateur
            throw new ApiException(HttpStatus.CONFLICT, "EVENT_FULL");
        }

        User user = entityManager.getReference(User.class, userId);
        if (existing == null) {
            Participation participation = new Participation();
            participation.setEvent(event);
            participation.setUser(user);
            participation.setStatus(ParticipationStatus.JOINED);
            participationRepository.save(participation);
        } else {
            existing.setStatus(ParticipationStatus.JOINED);
            existing.setLeftAt(null);
        }
        activityLogService.record(user, event, ActivityAction.JOINED);

        return new ParticipationResponse(eventId, ParticipationStatus.JOINED);
    }

    /** US-13 : quitter un événement. */
    @Transactional
    public ParticipationResponse leave(Long eventId, Long userId) {
        Event event = entityManager.find(Event.class, eventId);
        if (event == null) {
            throw new ApiException(HttpStatus.NOT_FOUND, "EVENT_NOT_FOUND");
        }

        Participation participation = participationRepository.findByEventIdAndUserId(eventId, userId)
                .filter(p -> p.getStatus() == ParticipationStatus.JOINED)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "NOT_REGISTERED"));
        ensureOpen(event);

        participation.setStatus(ParticipationStatus.LEFT);
        participation.setLeftAt(LocalDateTime.now());
        activityLogService.record(entityManager.getReference(User.class, userId), event, ActivityAction.LEFT);

        return new ParticipationResponse(eventId, ParticipationStatus.LEFT);
    }

    /** Événements à venir auxquels l'utilisateur est inscrit. */
    @Transactional(readOnly = true)
    public List<EventSummary> myUpcoming(Long userId) {
        return participationRepository
                .findUpcomingEventsOf(userId, ParticipationStatus.JOINED, EventStatus.ACTIVE, LocalDate.now())
                .stream().map(EventSummary::from).toList();
    }

    /** Événements à venir qu'il peut encore rejoindre (ni organisateur, ni inscrit, ni complet). */
    @Transactional(readOnly = true)
    public List<EventSummary> discover(Long userId) {
        List<Event> events = participationRepository
                .findDiscoverable(userId, ParticipationStatus.JOINED, EventStatus.ACTIVE, LocalDate.now());
        List<Long> ids = events.stream().map(Event::getId).toList();
        Map<Long, Long> counts = participationQueryService.countByEvent(ids);

        return events.stream()
                .filter(e -> counts.getOrDefault(e.getId(), 0L) + 1 < e.getMaxParticipants())
                .map(EventSummary::from)
                .toList();
    }

    /** Un événement annulé ou déjà passé n'accepte ni inscription ni désinscription. */
    private void ensureOpen(Event event) {
        if (event.getStatus() == EventStatus.CANCELLED) {
            throw new ApiException(HttpStatus.CONFLICT, "EVENT_CANCELLED");
        }
        if (LocalDateTime.of(event.getEventDate(), event.getEventTime()).isBefore(LocalDateTime.now())) {
            throw new ApiException(HttpStatus.CONFLICT, "EVENT_PAST");
        }
    }
}
