package com.isport.preferences.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import lombok.AllArgsConstructor;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.io.Serializable;

/** Clé composite (utilisateur, sport) de la table user_favorite_sports. */
@Embeddable
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode
public class UserFavoriteSportId implements Serializable {

    @Column(name = "user_id")
    private Long userId;

    @Column(name = "sport_id")
    private Long sportId;
}
