
package com.fanSafety.system.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.fanSafety.system.dto.ChatRequest;
import com.fanSafety.system.dto.ChatResponse;
import com.fanSafety.system.service.FanSafeChatService;

@RestController
@RequestMapping("/api/chat")
public class FanSafeChatController {

    private final FanSafeChatService chatService;

    public FanSafeChatController(FanSafeChatService chatService) {
        this.chatService = chatService;
    }

    @PostMapping
    public ResponseEntity<ChatResponse> chat(
            @RequestBody ChatRequest request) {

        if (request == null || request.getMessage() == null
                || request.getMessage().isBlank()) {

            return ResponseEntity
                    .badRequest()
                    .body(new ChatResponse(
                            "Please enter a question about FanSafe."));
        }

        String reply = chatService.getReply(request.getMessage());

        return ResponseEntity
                .status(HttpStatus.OK)
                .body(new ChatResponse(reply));
    }
}
