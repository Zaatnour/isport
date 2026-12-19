package com.isport.participation.service;

import com.isport.participation.dto.ParticipantInfo;
import com.isport.participation.entity.ParticipationStatus;
import com.isport.participation.repository.ParticipationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collection;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

/**
 * Lecture des participations, utilisée par les autres modules (ex. event).
 * Les autres modules passent par ce service, jamais par le repository.
 */
@Service
@RequiredArgsConstructor
public class ParticipationQueryService {

    private final ParticipationRepository participationRepository;

    /** Nombre de participants (statut JOINED) par événement ; 0 si aucun. */
    @Transactional(readOnly = true)
    public Map<Long, Long> countByEvent(Collection<Long> eventIds) {
        Map<Long, Long> counts = new HashMap<>();
        if (eventIds.isEmpty()) {
            return counts;
        }
        for (Object[] row : participationRepository.countByEventIds(eventIds, ParticipationStatus.JOINED)) {
            counts.put(((Number) row[0]).longValue(), ((Number) row[1]).longValue());
        }
        return counts;
    }

    /** Les événements (parmi ceux donnés) auxquels cet utilisateur participe. */
    @Transactional(readOnly = true)
    public Set<Long> joinedEventIds(Long userId, Collection<Long> eventIds) {
        if (eventIds.isEmpty()) {
            return new HashSet<>();
        }
        return new HashSet<>(participationRepository.findEventIdsByUser(userId, eventIds, ParticipationStatus.JOINED));
    }

    @Transactional(readOnly = true)
    public List<ParticipantInfo> participantsOf(Long eventId) {
        return participationRepository.findUsersByEvent(eventId, ParticipationStatus.JOINED).stream()
                .map(user -> new ParticipantInfo(user.getId(), user.getUsername()))
                .toList();
    }
}
