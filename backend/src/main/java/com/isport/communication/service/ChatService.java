package com.isport.communication.service;

import com.isport.auth.entity.User;
import com.isport.common.exception.ApiException;
import com.isport.common.security.AuthenticatedUser;
import com.isport.communication.dto.MessageResponse;
import com.isport.communication.entity.Message;
import com.isport.communication.repository.MessageRepository;
import com.isport.event.dto.EventResponse;
import com.isport.event.entity.Event;
import com.isport.event.entity.EventStatus;
import com.isport.event.service.EventService;
import jakarta.persistence.EntityManager;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.Collections;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;

/** US-16 : chat d'un événement, réservé à l'organisateur et aux participants. */
@Service
@RequiredArgsConstructor
public class ChatService {

    private static final int MAX_MESSAGES = 200;

    private final MessageRepository messageRepository;
    private final EventService eventService;
    private final NotificationService notificationService;
    private final EntityManager entityManager;

    @Transactional(readOnly = true)
    public List<MessageResponse> getMessages(Long eventId, Long userId) {
        requireMember(eventId, userId);

        List<Message> messages = new ArrayList<>(messageRepository.findLatest(eventId, PageRequest.of(0, MAX_MESSAGES)));
        Collections.reverse(messages); // du plus ancien au plus récent
        return messages.stream().map(this::toResponse).toList();
    }

    @Transactional
    public MessageResponse send(Long eventId, AuthenticatedUser sender, String content) {
        EventResponse event = requireMember(eventId, sender.id());
        if (event.status() == EventStatus.CANCELLED) {
            throw new ApiException(HttpStatus.CONFLICT, "EVENT_CANCELLED");
        }

        Message message = new Message();
        message.setEvent(entityManager.getReference(Event.class, eventId));
        message.setSender(entityManager.getReference(User.class, sender.id()));
        message.setContent(content.trim());
        Message saved = messageRepository.save(message);

        // Notifier tous les membres du chat sauf l'expéditeur
        Set<Long> recipients = new LinkedHashSet<>();
        recipients.add(event.organizer().id());
        event.participants().forEach(p -> recipients.add(p.id()));
        recipients.remove(sender.id());
        notificationService.notifyNewMessage(eventId, event.title(), sender.username(), saved.getContent(), recipients);

        return new MessageResponse(saved.getId(), saved.getContent(), saved.getCreatedAt(),
                new MessageResponse.SenderInfo(sender.id(), sender.username()));
    }

    /** 404 si l'événement n'existe pas, 403 si l'utilisateur n'est ni organisateur ni participant. */
    private EventResponse requireMember(Long eventId, Long userId) {
        EventResponse event = eventService.getDetail(eventId, userId);
        if (!event.mine() && !event.participating()) {
            throw new ApiException(HttpStatus.FORBIDDEN, "NOT_ALLOWED");
        }
        return event;
    }

    private MessageResponse toResponse(Message m) {
        return new MessageResponse(m.getId(), m.getContent(), m.getCreatedAt(),
                new MessageResponse.SenderInfo(m.getSender().getId(), m.getSender().getUsername()));
    }
}
