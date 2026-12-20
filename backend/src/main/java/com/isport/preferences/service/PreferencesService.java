package com.isport.preferences.service;

import com.isport.auth.entity.User;
import com.isport.event.entity.Sport;
import com.isport.event.service.SportService;
import com.isport.preferences.entity.UserFavoriteSport;
import com.isport.preferences.repository.UserFavoriteSportRepository;
import jakarta.persistence.EntityManager;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/** US-24 : sports préférés (facultatif : zéro, un ou plusieurs). Le frontend s'en sert pour US-25. */
@Service
@RequiredArgsConstructor
public class PreferencesService {

    private final UserFavoriteSportRepository favoriteSportRepository;
    private final SportService sportService;
    private final EntityManager entityManager;

    @Transactional(readOnly = true)
    public List<String> getFavoriteSports(Long userId) {
        return favoriteSportRepository.findSportNamesByUserId(userId);
    }

    /** Remplace toute la sélection par celle envoyée. */
    @Transactional
    public List<String> saveFavoriteSports(Long userId, List<String> sportNames) {
        List<Sport> sports = sportService.findAllByNames(sportNames);

        favoriteSportRepository.deleteAllByUser(userId);

        User user = entityManager.getReference(User.class, userId);
        for (Sport sport : sports) {
            UserFavoriteSport favorite = new UserFavoriteSport();
            favorite.setUser(user);
            favorite.setSport(sport);
            entityManager.persist(favorite);
        }

        return sports.stream().map(Sport::getName).sorted().toList();
    }
}
