package com.isport.event.service;

import com.isport.auth.entity.User;
import com.isport.common.exception.ApiException;
import com.isport.communication.service.NotificationService;
import com.isport.event.dto.CreateEventRequest;
import com.isport.event.dto.EventResponse;
import com.isport.event.dto.RecentEventResponse;
import com.isport.event.entity.Event;
import com.isport.event.entity.EventStatus;
import com.isport.event.entity.Sport;
import com.isport.event.repository.EventRepository;
import com.isport.event.repository.SportRepository;
import com.isport.participation.dto.ParticipantInfo;
import com.isport.participation.entity.ActivityAction;
import com.isport.participation.service.ActivityLogService;
import com.isport.participation.service.ParticipationQueryService;
import jakarta.persistence.EntityManager;
import jakarta.persistence.LockModeType;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class EventService {

    private final EventRepository eventRepository;
    private final SportRepository sportRepository;
    private final EntityManager entityManager;
    private final ParticipationQueryService participationQueryService;
    private final ActivityLogService activityLogService;
    private final NotificationService notificationService;

    /** US-08 : événements à venir et non annulés. */
    @Transactional(readOnly = true)
    public List<EventResponse> listUpcoming(Long currentUserId) {
        List<Event> events = eventRepository.findUpcoming(EventStatus.ACTIVE, LocalDate.now());
        List<Long> ids = events.stream().map(Event::getId).toList();

        Map<Long, Long> counts = participationQueryService.countByEvent(ids);
        Set<Long> joined = participationQueryService.joinedEventIds(currentUserId, ids);

        return events.stream()
                .map(e -> toResponse(e, currentUserId, counts.getOrDefault(e.getId(), 0L),
                        joined.contains(e.getId()), List.of()))
                .toList();
    }

    /** US-09 : détail d'un événement (participants inclus). */
    @Transactional(readOnly = true)
    public EventResponse getDetail(Long eventId, Long currentUserId) {
        return detailResponse(findOrThrow(eventId), currentUserId);
    }

    /** US-05 / US-06 : création ; l'organisateur est l'utilisateur du token, jamais le corps de la requête. */
    @Transactional
    public EventResponse create(Long organizerId, CreateEventRequest request) {
        Sport sport = sportRepository.findByNameIgnoreCase(request.sport().trim())
                .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "UNKNOWN_SPORT"));

        if (LocalDateTime.of(request.date(), request.time()).isBefore(LocalDateTime.now())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "EVENT_IN_THE_PAST");
        }

        Event event = new Event();
        event.setTitle(request.title().trim());
        event.setSport(sport);
        event.setOrganizer(entityManager.getReference(User.class, organizerId));
        event.setEventDate(request.date());
        event.setEventTime(request.time());
        event.setLocation(blankToNull(request.location()));
        event.setLatitude(request.latitude());
        event.setLongitude(request.longitude());
        event.setMaxParticipants(request.maxParticipants());
        event.setDescription(blankToNull(request.description()));

        Event saved = eventRepository.save(event);
        activityLogService.record(saved.getOrganizer(), saved, ActivityAction.CREATED);

        return detailResponse(saved, organizerId);
    }

    /** US-07 / US-18 : annulation réservée à l'organisateur ; les participants sont notifiés. */
    @Transactional
    public EventResponse cancel(Long eventId, Long currentUserId) {
        // Même verrou que join() : aucune inscription ne peut passer pendant l'annulation
        entityManager.find(Event.class, eventId, LockModeType.PESSIMISTIC_WRITE);
        Event event = findOrThrow(eventId);

        if (!event.getOrganizer().getId().equals(currentUserId)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "NOT_ORGANIZER");
        }
        if (event.getStatus() == EventStatus.CANCELLED) {
            throw new ApiException(HttpStatus.CONFLICT, "EVENT_ALREADY_CANCELLED");
        }
        if (LocalDateTime.of(event.getEventDate(), event.getEventTime()).isBefore(LocalDateTime.now())) {
            throw new ApiException(HttpStatus.CONFLICT, "EVENT_PAST");
        }

        event.setStatus(EventStatus.CANCELLED);
        event.setCancelledAt(LocalDateTime.now());

        List<ParticipantInfo> participants = participationQueryService.participantsOf(event.getId());
        notificationService.notifyEventCancelled(event, participants.stream().map(ParticipantInfo::id).toList());

        return toResponse(event, currentUserId, participants.size(), false, participants);
    }

    /** Page d'accueil : les derniers événements créés (limite bornée entre 1 et 20). */
    @Transactional(readOnly = true)
    public List<RecentEventResponse> recent(int limit) {
        int size = Math.max(1, Math.min(limit, 20));
        return eventRepository.findRecent(EventStatus.ACTIVE, LocalDate.now(), PageRequest.of(0, size)).stream()
                .map(e -> new RecentEventResponse(e.getId(), e.getTitle()))
                .toList();
    }

    /** Pour le profil : événements créés par l'utilisateur (sport et organisateur déjà chargés). */
    @Transactional(readOnly = true)
    public List<Event> findCreatedBy(Long userId) {
        return eventRepository.findByOrganizerWithDetails(userId);
    }

    @Transactional(readOnly = true)
    public long countCreatedBy(Long userId) {
        return eventRepository.countByOrganizerId(userId);
    }

    // ------------------------------------------------------------------ helpers

    private Event findOrThrow(Long eventId) {
        return eventRepository.findDetailedById(eventId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "EVENT_NOT_FOUND"));
    }

    private EventResponse detailResponse(Event event, Long currentUserId) {
        List<ParticipantInfo> participants = participationQueryService.participantsOf(event.getId());
        boolean participating = participants.stream().anyMatch(p -> p.id().equals(currentUserId));
        return toResponse(event, currentUserId, participants.size(), participating, participants);
    }

    private EventResponse toResponse(Event e, Long currentUserId, long participantsCount,
                                     boolean participating, List<ParticipantInfo> participants) {
        int max = e.getMaxParticipants();
        User organizer = e.getOrganizer();
        // L'organisateur compte comme participant (il n'a pas de ligne dans participations)
        long total = participantsCount + 1;
        int remaining = (int) Math.max(0, max - total);
        List<ParticipantInfo> everyone = new java.util.ArrayList<>();
        everyone.add(new ParticipantInfo(organizer.getId(), organizer.getUsername()));
        participants.stream().filter(p -> !p.id().equals(organizer.getId())).forEach(everyone::add);

        return new EventResponse(
                e.getId(), e.getTitle(), e.getSport().getName(), e.getDescription(),
                e.getEventDate(), e.getEventTime(), e.getLocation(),
                e.getLatitude(), e.getLongitude(),
                max, total, remaining, e.getStatus(),
                new EventResponse.OrganizerInfo(organizer.getId(), organizer.getUsername()),
                organizer.getId().equals(currentUserId), participating, everyone);
    }

    private String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
