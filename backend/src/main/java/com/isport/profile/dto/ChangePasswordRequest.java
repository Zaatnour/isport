package com.isport.profile.dto;

import jakarta.validation.constraints.NotBlank;

/** La force du nouveau mot de passe est vérifiée dans UserService (réponse 422). */
public record ChangePasswordRequest(
        @NotBlank String currentPassword,
        @NotBlank String newPassword
) {
}
