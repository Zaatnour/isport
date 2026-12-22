package com.isport.common.security;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.annotation.Order;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;

/**
 * Les photos de profil sont affichées par de simples balises <img>, qui n'envoient pas le token :
 * le dossier /uploads est donc public (lecture seule). Le reste de l'API reste protégé
 * par la chaîne principale de SecurityConfig.
 */
@Configuration
public class UploadsSecurityConfig {

    @Bean
    @Order(1)
    public SecurityFilterChain uploadsSecurityFilterChain(HttpSecurity http) throws Exception {
        http
                .securityMatcher("/uploads/**")
                .csrf(AbstractHttpConfigurer::disable)
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth.anyRequest().permitAll());
        return http.build();
    }
}
