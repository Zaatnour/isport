package com.isport.profile.service;

import com.isport.auth.entity.User;
import com.isport.auth.service.UserService;
import com.isport.event.dto.EventResponse;
import com.isport.event.entity.Event;
import com.isport.event.service.EventService;
import com.isport.participation.entity.Participation;
import com.isport.participation.service.ParticipationQueryService;
import com.isport.profile.dto.HistoryItemResponse;
import com.isport.profile.dto.PhotoResponse;
import com.isport.profile.dto.ProfileResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ProfileService {

    private final UserService userService;
    private final EventService eventService;
    private final ParticipationQueryService participationQueryService;
    private final PhotoStorageService photoStorageService;

    /** US-19 et US-23 : informations du compte et statistiques (créés / rejoints). */
    @Transactional(readOnly = true)
    public ProfileResponse getProfile(Long userId) {
        User user = userService.getById(userId);
        return new ProfileResponse(
                user.getId(), user.getUsername(), user.getEmail(), user.getBio(), user.getPhotoUrl(),
                user.getCreatedAt(),
                eventService.countCreatedBy(userId),
                participationQueryService.countJoinedBy(userId));
    }

    /** US-22 : événements créés et rejoints (passés, futurs, annulés, quittés) ; le frontend les classe. */
    @Transactional(readOnly = true)
    public List<HistoryItemResponse> getHistory(Long userId) {
        List<HistoryItemResponse> items = new ArrayList<>();

        for (Event event : eventService.findCreatedBy(userId)) {
            items.add(toItem(event, "ORGANIZER", null));
        }
        for (Participation participation : participationQueryService.participationsOf(userId)) {
            items.add(toItem(participation.getEvent(), "PARTICIPANT", participation.getStatus().name()));
        }

        items.sort(Comparator.comparing(HistoryItemResponse::date).thenComparing(HistoryItemResponse::time));
        return items;
    }

    /** US-21 : remplace la photo de profil et supprime l'ancienne du disque. */
    @Transactional
    public PhotoResponse updatePhoto(Long userId, MultipartFile file) {
        String newUrl = photoStorageService.store(userId, file);
        String previousUrl = userService.replacePhotoUrl(userId, newUrl);
        photoStorageService.delete(previousUrl);
        return new PhotoResponse(newUrl);
    }

    @Transactional
    public void updateProfile(Long userId, String username, String bio) {
        userService.updateProfile(userId, username, bio);
    }

    /** US-20 */
    @Transactional
    public void changePassword(Long userId, String currentPassword, String newPassword) {
        userService.changePassword(userId, currentPassword, newPassword);
    }

    private HistoryItemResponse toItem(Event e, String role, String participationStatus) {
        return new HistoryItemResponse(
                e.getId(), e.getTitle(), e.getSport().getName(), e.getDescription(),
                e.getEventDate(), e.getEventTime(), e.getLocation(), e.getLatitude(), e.getLongitude(),
                e.getMaxParticipants(), e.getStatus(),
                new EventResponse.OrganizerInfo(e.getOrganizer().getId(), e.getOrganizer().getUsername()),
                role, participationStatus);
    }
}
