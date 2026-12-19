package com.isport.participation.service;

import com.isport.auth.entity.User;
import com.isport.event.entity.Event;
import com.isport.participation.entity.ActivityAction;
import com.isport.participation.entity.ActivityLog;
import com.isport.participation.repository.ActivityLogRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Enregistre chaque création, « rejoindre » et « quitter » (historique et statistiques du profil). */
@Service
@RequiredArgsConstructor
public class ActivityLogService {

    private final ActivityLogRepository activityLogRepository;

    @Transactional
    public void record(User user, Event event, ActivityAction action) {
        ActivityLog entry = new ActivityLog();
        entry.setUser(user);
        entry.setEvent(event);
        entry.setAction(action);
        activityLogRepository.save(entry);
    }
}
