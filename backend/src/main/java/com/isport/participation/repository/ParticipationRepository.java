package com.isport.participation.repository;

import com.isport.auth.entity.User;
import com.isport.event.entity.Event;
import com.isport.event.entity.EventStatus;
import com.isport.participation.entity.Participation;
import com.isport.participation.entity.ParticipationStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface ParticipationRepository extends JpaRepository<Participation, Long> {

    /** Lignes [eventId, nombre de participants] pour plusieurs événements en une seule requête. */
    @Query("select p.event.id, count(p) from Participation p "
            + "where p.event.id in :eventIds and p.status = :status group by p.event.id")
    List<Object[]> countByEventIds(@Param("eventIds") Collection<Long> eventIds,
                                   @Param("status") ParticipationStatus status);

    /** Parmi ces événements, ceux auxquels l'utilisateur participe. */
    @Query("select p.event.id from Participation p "
            + "where p.user.id = :userId and p.event.id in :eventIds and p.status = :status")
    List<Long> findEventIdsByUser(@Param("userId") Long userId,
                                  @Param("eventIds") Collection<Long> eventIds,
                                  @Param("status") ParticipationStatus status);

    /** Les participants d'un événement, dans l'ordre d'inscription. */
    @Query("select p.user from Participation p "
            + "where p.event.id = :eventId and p.status = :status order by p.joinedAt")
    List<User> findUsersByEvent(@Param("eventId") Long eventId,
                                @Param("status") ParticipationStatus status);

    Optional<Participation> findByEventIdAndUserId(Long eventId, Long userId);

    long countByEventIdAndStatus(Long eventId, ParticipationStatus status);

    long countByUserIdAndStatusAndEvent_Status(Long userId, ParticipationStatus status, EventStatus eventStatus);

    /** « Mes participations » : événements à venir, non annulés, auxquels l'utilisateur est inscrit. */
    @Query("select e from Participation p join p.event e join fetch e.sport "
            + "where p.user.id = :userId and p.status = :status "
            + "and e.status = :eventStatus and e.eventDate >= :today "
            + "order by e.eventDate, e.eventTime")
    List<Event> findUpcomingEventsOf(@Param("userId") Long userId,
                                     @Param("status") ParticipationStatus status,
                                     @Param("eventStatus") EventStatus eventStatus,
                                     @Param("today") LocalDate today);

    /** « À découvrir » : événements à venir que l'utilisateur n'organise pas et qu'il n'a pas rejoints. */
    @Query("select e from Event e join fetch e.sport "
            + "where e.status = :eventStatus and e.eventDate >= :today and e.organizer.id <> :userId "
            + "and e.id not in (select p.event.id from Participation p "
            + "where p.user.id = :userId and p.status = :status) "
            + "order by e.eventDate, e.eventTime")
    List<Event> findDiscoverable(@Param("userId") Long userId,
                                 @Param("status") ParticipationStatus status,
                                 @Param("eventStatus") EventStatus eventStatus,
                                 @Param("today") LocalDate today);

    /** Toutes les participations d'un utilisateur (JOINED et LEFT), avec l'événement chargé (historique). */
    @Query("select p from Participation p join fetch p.event e join fetch e.sport join fetch e.organizer "
            + "where p.user.id = :userId")
    List<Participation> findAllWithEventByUserId(@Param("userId") Long userId);
}
