package com.isport.common.security;

/**
 * L'utilisateur connecté, tel que lu dans le token JWT.
 * Dans un contrôleur : @AuthenticationPrincipal AuthenticatedUser user
 */
public record AuthenticatedUser(Long id, String username) {
}
