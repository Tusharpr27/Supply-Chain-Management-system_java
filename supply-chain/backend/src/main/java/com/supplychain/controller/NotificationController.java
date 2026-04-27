package com.supplychain.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.supplychain.dto.ManagerNotificationDTO;
import com.supplychain.service.ManagerNotificationService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final ManagerNotificationService notificationService;

    @GetMapping("/managers/{username}")
    public ResponseEntity<List<ManagerNotificationDTO>> getManagerNotifications(
            @PathVariable String username,
            @RequestParam(defaultValue = "false") boolean unreadOnly) {
        return ResponseEntity.ok(notificationService.getManagerNotifications(username, unreadOnly));
    }

    @GetMapping("/managers/{username}/unread-count")
    public ResponseEntity<Map<String, Long>> unreadCount(@PathVariable String username) {
        return ResponseEntity.ok(Map.of("count", notificationService.getUnreadCount(username)));
    }

    @PatchMapping("/{id}/read")
    public ResponseEntity<Void> markRead(@PathVariable Long id) {
        notificationService.markAsRead(id);
        return ResponseEntity.noContent().build();
    }
}
