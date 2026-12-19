package com.isport.participation.repository;

import com.isport.auth.entity.User;
import com.isport.participation.entity.Participation;
import com.isport.participation.entity.ParticipationStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;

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
}
