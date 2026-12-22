package com.isport.communication.repository;

import com.isport.communication.entity.Message;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface MessageRepository extends JpaRepository<Message, Long> {

    /** Les derniers messages d'un événement, du plus récent au plus ancien (expéditeur chargé). */
    @Query("select m from Message m join fetch m.sender where m.event.id = :eventId "
            + "order by m.createdAt desc, m.id desc")
    List<Message> findLatest(@Param("eventId") Long eventId, Pageable pageable);
}
