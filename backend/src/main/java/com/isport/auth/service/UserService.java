package com.isport.auth.service;

import com.isport.auth.entity.User;
import com.isport.auth.repository.UserRepository;
import com.isport.common.exception.ApiException;
import com.isport.common.security.PasswordPolicy;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Accès au compte utilisateur pour les autres modules (profil). */
@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    /** Token valide mais compte supprimé : 401, le frontend renvoie alors vers la connexion. */
    @Transactional(readOnly = true)
    public User getById(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "USER_NOT_FOUND"));
    }

    /**
     * US-20 : 403 si le mot de passe actuel est faux (le frontend affiche « mot de passe actuel incorrect »),
     * 422 si le nouveau mot de passe est trop faible ou identique à l'ancien.
     */
    @Transactional
    public void updateProfile(Long userId, String username, String bio) {
        User user = getById(userId);
        String name = username.trim();
        if (name.length() < 3) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "INVALID_USERNAME");
        }
        if (!name.equals(user.getUsername()) && userRepository.existsByUsername(name)) {
            throw new ApiException(HttpStatus.CONFLICT, "USERNAME_TAKEN");
        }
        user.setUsername(name);
        user.setBio(bio == null || bio.isBlank() ? null : bio.trim());
    }

    @Transactional
    public void changePassword(Long userId, String currentPassword, String newPassword) {
        User user = getById(userId);

        if (!passwordEncoder.matches(currentPassword, user.getPassword())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "WRONG_PASSWORD");
        }
        if (!PasswordPolicy.isStrong(newPassword)) {
            throw new ApiException(HttpStatus.valueOf(422), "WEAK_PASSWORD");
        }
        if (passwordEncoder.matches(newPassword, user.getPassword())) {
            throw new ApiException(HttpStatus.valueOf(422), "SAME_PASSWORD");
        }
        user.setPassword(passwordEncoder.encode(newPassword));
    }

    /** US-21 : enregistre la nouvelle photo et renvoie l'ancienne adresse (à supprimer du disque). */
    @Transactional
    public String replacePhotoUrl(Long userId, String newPhotoUrl) {
        User user = getById(userId);
        String previous = user.getPhotoUrl();
        user.setPhotoUrl(newPhotoUrl);
        return previous;
    }
}
