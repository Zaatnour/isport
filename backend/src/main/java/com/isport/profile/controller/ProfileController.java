package com.isport.profile.controller;

import com.isport.common.security.AuthenticatedUser;
import com.isport.profile.dto.ChangePasswordRequest;
import com.isport.profile.dto.HistoryItemResponse;
import com.isport.profile.dto.PhotoResponse;
import com.isport.profile.dto.UpdateProfileRequest;
import com.isport.profile.dto.ProfileResponse;
import com.isport.profile.service.ProfileService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/profile/me")
@RequiredArgsConstructor
public class ProfileController {

    private final ProfileService profileService;

    /** Sert aussi à vérifier que la session (le token) est valide : 200 ou 401. */
    @GetMapping
    public ProfileResponse me(@AuthenticationPrincipal AuthenticatedUser user) {
        return profileService.getProfile(user.id());
    }

    /** Modifie uniquement le compte du token : aucun identifiant n'est accepté du client. */
    @PatchMapping
    public ResponseEntity<Void> update(@Valid @RequestBody UpdateProfileRequest request,
                                       @AuthenticationPrincipal AuthenticatedUser user) {
        profileService.updateProfile(user.id(), request.username(), request.bio());
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/history")
    public List<HistoryItemResponse> history(@AuthenticationPrincipal AuthenticatedUser user) {
        return profileService.getHistory(user.id());
    }

    @PostMapping(value = "/photo", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public PhotoResponse uploadPhoto(@RequestParam("photo") MultipartFile photo,
                                     @AuthenticationPrincipal AuthenticatedUser user) {
        return profileService.updatePhoto(user.id(), photo);
    }

    @PatchMapping("/password")
    public ResponseEntity<Void> changePassword(@Valid @RequestBody ChangePasswordRequest request,
                                               @AuthenticationPrincipal AuthenticatedUser user) {
        profileService.changePassword(user.id(), request.currentPassword(), request.newPassword());
        return ResponseEntity.noContent().build();
    }
}
