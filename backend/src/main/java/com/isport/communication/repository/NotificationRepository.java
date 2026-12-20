package com.isport.communication.repository;

import com.isport.communication.entity.Notification;
import com.isport.communication.entity.NotificationType;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface NotificationRepository extends JpaRepository<Notification, Long> {

    @Query("select n from Notification n left join fetch n.event where n.user.id = :userId "
            + "order by n.createdAt desc, n.id desc")
    List<Notification> findByUser(@Param("userId") Long userId, Pageable pageable);

    Optional<Notification> findByIdAndUserId(Long id, Long userId);

    boolean existsByUserIdAndEventIdAndTypeAndReadAtIsNull(Long userId, Long eventId, NotificationType type);
}
