package com.isport.communication.service;

import com.isport.auth.entity.User;
import com.isport.common.exception.ApiException;
import com.isport.communication.dto.NotificationResponse;
import com.isport.communication.entity.Notification;
import com.isport.communication.entity.NotificationType;
import com.isport.communication.repository.NotificationRepository;
import com.isport.event.entity.Event;
import jakarta.persistence.EntityManager;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Collection;
import java.util.List;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private static final DateTimeFormatter DATE = DateTimeFormatter.ofPattern("dd/MM/yyyy");
    private static final DateTimeFormatter TIME = DateTimeFormatter.ofPattern("HH:mm");
    private static final int MAX_NOTIFICATIONS = 100;
    private static final int PREVIEW_LENGTH = 80;

    private final NotificationRepository notificationRepository;
    private final EntityManager entityManager;

    /** US-18 : prévenir les participants qu'un événement est annulé (appelé par EventService). */
    @Transactional
    public void notifyEventCancelled(Event event, Collection<Long> recipientIds) {
        if (recipientIds.isEmpty()) {
            return;
        }
        String body = "L'événement « " + event.getTitle() + " » prévu le "
                + event.getEventDate().format(DATE) + " à " + event.getEventTime().format(TIME)
                + " a été annulé par l'organisateur.";

        List<Notification> notifications = recipientIds.stream()
                .map(userId -> build(userId, event, NotificationType.EVENT_CANCELLED, "Événement annulé", body))
                .toList();
        notificationRepository.saveAll(notifications);
    }

    /**
     * US-17 : prévenir d'un nouveau message. Une seule notification non lue par personne et par événement,
     * pour ne pas inonder la liste quand la conversation est active.
     */
    @Transactional
    public void notifyNewMessage(Long eventId, String eventTitle, String senderName,
                                 String content, Collection<Long> recipientIds) {
        Event event = entityManager.getReference(Event.class, eventId);
        String preview = content.length() > PREVIEW_LENGTH ? content.substring(0, PREVIEW_LENGTH) + "…" : content;
        String body = senderName + " : " + preview;

        for (Long userId : recipientIds) {
            boolean alreadyNotified = notificationRepository.existsByUserIdAndEventIdAndTypeAndReadAtIsNull(
                    userId, eventId, NotificationType.NEW_MESSAGE);
            if (!alreadyNotified) {
                notificationRepository.save(build(userId, event, NotificationType.NEW_MESSAGE,
                        "Nouveau message dans « " + eventTitle + " »", body));
            }
        }
    }

    @Transactional(readOnly = true)
    public List<NotificationResponse> listFor(Long userId) {
        return notificationRepository.findByUser(userId, PageRequest.of(0, MAX_NOTIFICATIONS)).stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public NotificationResponse markRead(Long notificationId, Long userId) {
        Notification notification = notificationRepository.findByIdAndUserId(notificationId, userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "NOTIFICATION_NOT_FOUND"));
        if (notification.getReadAt() == null) {
            notification.setReadAt(LocalDateTime.now());
        }
        return toResponse(notification);
    }

    private Notification build(Long userId, Event event, NotificationType type, String title, String body) {
        Notification notification = new Notification();
        notification.setUser(entityManager.getReference(User.class, userId));
        notification.setEvent(event);
        notification.setType(type);
        notification.setTitle(title);
        notification.setBody(body);
        return notification;
    }

    private NotificationResponse toResponse(Notification n) {
        Long eventId = n.getEvent() != null ? n.getEvent().getId() : null;
        return new NotificationResponse(n.getId(), eventId, n.getType(), n.getTitle(), n.getBody(),
                n.getCreatedAt(), n.getReadAt());
    }
}
