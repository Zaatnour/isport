package com.isport.auth.dto;

/** Réponse de POST /api/auth/login : le frontend lit data.token. */
public record AuthResponse(String token) {
}
