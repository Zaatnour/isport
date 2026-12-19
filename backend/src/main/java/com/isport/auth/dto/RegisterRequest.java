package com.isport.auth.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/** Mêmes règles que le formulaire d'inscription du frontend. */
public record RegisterRequest(

        @NotBlank(message = "Veuillez introduire votre identifiant")
        @Size(min = 3, max = 50, message = "L'identifiant doit contenir entre 3 et 50 caractères")
        String username,

        @NotBlank(message = "Veuillez introduire votre email")
        @Email(message = "Adresse email invalide")
        @Size(max = 120, message = "Email trop long")
        String email,

        @NotBlank(message = "Veuillez introduire votre mot de passe")
        @Size(min = 8, max = 100, message = "Le mot de passe doit contenir au moins 8 caractères")
        @Pattern(regexp = "^(?=.*[A-Z])(?=.*[0-9])(?=.*[^a-zA-Z0-9]).+$",
                message = "Le mot de passe doit contenir une majuscule, un chiffre et un caractère spécial")
        String password
) {
}
