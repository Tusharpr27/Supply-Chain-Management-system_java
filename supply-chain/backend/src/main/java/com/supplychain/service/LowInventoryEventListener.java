package com.supplychain.service;

import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

import com.supplychain.event.LowInventoryEvent;
import com.supplychain.repository.InventoryRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Component
@RequiredArgsConstructor
@Slf4j
public class LowInventoryEventListener {

    private final InventoryRepository inventoryRepository;
    private final ManagerNotificationService managerNotificationService;

    @Async("notificationExecutor")
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onLowInventory(LowInventoryEvent event) {
        inventoryRepository.findById(event.getInventoryId()).ifPresentOrElse(
                inventory -> managerNotificationService.notifyManagersForLowInventory(inventory, event.getThreshold()),
                () -> log.warn("Inventory not found for low inventory event. inventoryId={}", event.getInventoryId())
        );
    }
}
