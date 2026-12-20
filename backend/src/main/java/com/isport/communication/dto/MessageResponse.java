package com.isport.communication.dto;

import java.time.LocalDateTime;

/** Un message du chat : { id, content, createdAt, sender: { id, username } }. */
public record MessageResponse(Long id, String content, LocalDateTime createdAt, SenderInfo sender) {

    public record SenderInfo(Long id, String username) {
    }
}
