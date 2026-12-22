package com.isport.event.repository;

import com.isport.event.entity.Event;
import com.isport.event.entity.EventStatus;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface EventRepository extends JpaRepository<Event, Long> {

    /** Événements à venir, du plus proche au plus lointain (sport et organisateur chargés d'un coup). */
    @Query("select e from Event e join fetch e.sport join fetch e.organizer "
            + "where e.status = :status and e.eventDate >= :today "
            + "order by e.eventDate, e.eventTime")
    List<Event> findUpcoming(@Param("status") EventStatus status, @Param("today") LocalDate today);

    @Query("select e from Event e join fetch e.sport join fetch e.organizer where e.id = :id")
    Optional<Event> findDetailedById(@Param("id") Long id);

    /** Derniers événements créés (page d'accueil). */
    @Query("select e from Event e where e.status = :status and e.eventDate >= :today order by e.createdAt desc")
    List<Event> findRecent(@Param("status") EventStatus status,
                           @Param("today") LocalDate today,
                           Pageable pageable);

    /** Tous les événements créés par un utilisateur (historique du profil). */
    @Query("select e from Event e join fetch e.sport join fetch e.organizer where e.organizer.id = :userId")
    List<Event> findByOrganizerWithDetails(@Param("userId") Long userId);

    long countByOrganizerId(Long organizerId);
}
