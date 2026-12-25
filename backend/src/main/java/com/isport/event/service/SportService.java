package com.isport.event.service;

import com.isport.common.exception.ApiException;
import com.isport.event.entity.Sport;
import com.isport.event.repository.SportRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.Collection;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class SportService {

    private final SportRepository sportRepository;

    /** Retrouve les sports par leur nom (sans doublons) ; 400 UNKNOWN_SPORT si l'un d'eux n'existe pas. */
    @Transactional(readOnly = true)
    public List<String> allNames() {
        return sportRepository.findAll(Sort.by("name")).stream().map(Sport::getName).toList();
    }

    @Transactional(readOnly = true)
    public List<Sport> findAllByNames(Collection<String> names) {
        List<Sport> sports = new ArrayList<>();
        Set<Long> seen = new HashSet<>();
        for (String name : names) {
            if (name == null || name.isBlank()) {
                continue;
            }
            Sport sport = sportRepository.findByNameIgnoreCase(name.trim())
                    .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "UNKNOWN_SPORT"));
            if (seen.add(sport.getId())) {
                sports.add(sport);
            }
        }
        return sports;
    }
}
