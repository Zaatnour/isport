package com.isport.preferences.repository;

import com.isport.preferences.entity.UserFavoriteSport;
import com.isport.preferences.entity.UserFavoriteSportId;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface UserFavoriteSportRepository extends JpaRepository<UserFavoriteSport, UserFavoriteSportId> {

    @Query("select f.sport.name from UserFavoriteSport f where f.id.userId = :userId order by f.sport.name")
    List<String> findSportNamesByUserId(@Param("userId") Long userId);

    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("delete from UserFavoriteSport f where f.id.userId = :userId")
    void deleteAllByUser(@Param("userId") Long userId);
}
