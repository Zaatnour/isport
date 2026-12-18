package com.isport.preferences.entity;

import com.isport.auth.entity.User;
import com.isport.event.entity.Sport;
import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.MapsId;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "user_favorite_sports")
@Getter
@Setter
@NoArgsConstructor
public class UserFavoriteSport {

    @EmbeddedId
    private UserFavoriteSportId id = new UserFavoriteSportId();

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @MapsId("userId")
    @JoinColumn(name = "user_id")
    private User user;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @MapsId("sportId")
    @JoinColumn(name = "sport_id")
    private Sport sport;
}
