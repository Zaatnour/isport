package com.isport.auth.dto;

/** Réponse de POST /api/auth/register (jamais le mot de passe). */
public record RegisterResponse(Long id, String username, String email) {
}
