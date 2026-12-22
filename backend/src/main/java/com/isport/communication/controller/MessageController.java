package com.isport.communication.controller;

import com.isport.common.security.AuthenticatedUser;
import com.isport.communication.dto.MessageResponse;
import com.isport.communication.dto.SendMessageRequest;
import com.isport.communication.service.ChatService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/events/{eventId}/messages")
@RequiredArgsConstructor
public class MessageController {

    private final ChatService chatService;

    @GetMapping
    public List<MessageResponse> list(@PathVariable Long eventId, @AuthenticationPrincipal AuthenticatedUser user) {
        return chatService.getMessages(eventId, user.id());
    }

    @PostMapping
    public ResponseEntity<MessageResponse> send(@PathVariable Long eventId,
                                                @Valid @RequestBody SendMessageRequest request,
                                                @AuthenticationPrincipal AuthenticatedUser user) {
        return ResponseEntity.status(HttpStatus.CREATED).body(chatService.send(eventId, user, request.content()));
    }
}
