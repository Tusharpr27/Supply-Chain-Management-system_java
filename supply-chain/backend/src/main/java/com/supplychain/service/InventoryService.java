package com.supplychain.service;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.supplychain.dto.InventoryDTO;
import com.supplychain.entity.Inventory;
import com.supplychain.event.LowInventoryEvent;
import com.supplychain.repository.InventoryRepository;
import com.supplychain.repository.ManagerNotificationRepository;
import com.supplychain.repository.ProductRepository;
import com.supplychain.repository.WarehouseRepository;

import lombok.RequiredArgsConstructor;

// ========== INVENTORY SERVICE ==========
@Service
@RequiredArgsConstructor
@Transactional
public class InventoryService {

    private final InventoryRepository inventoryRepo;
    private final ManagerNotificationRepository notificationRepo;
    private final ProductRepository productRepo;
    private final WarehouseRepository warehouseRepo;
    private final ApplicationEventPublisher eventPublisher;

    @Value("${app.inventory.low-threshold:5}")
    private int lowThreshold;

    public List<InventoryDTO> findAll() {
        return inventoryRepo.findAll().stream().map(this::toDTO).collect(Collectors.toList());
    }

    public List<InventoryDTO> findLowStock() {
        return inventoryRepo.findAll().stream()
                .filter(this::isLowStock)
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    public InventoryDTO save(InventoryDTO dto) {
        Inventory inv = dto.getId() != null ? inventoryRepo.findById(dto.getId()).orElse(new Inventory()) : new Inventory();
        Integer previousQuantity = inv.getQuantity();
        inv.setQuantity(dto.getQuantity());
        inv.setReorderLevel(dto.getReorderLevel());
        if (dto.getProductId() != null) {
            inv.setProduct(productRepo.findById(dto.getProductId()).orElseThrow());
        }
        if (dto.getWarehouseId() != null) {
            inv.setWarehouse(warehouseRepo.findById(dto.getWarehouseId()).orElseThrow());
        }
        Inventory saved = inventoryRepo.save(inv);
        int effectiveThreshold = resolveLowStockThreshold(saved);
        boolean currentlyLow = saved.getQuantity() != null && saved.getQuantity() <= effectiveThreshold;
        boolean noPreviousNotification = !notificationRepo.existsByInventoryIdAndType(saved.getId(), "LOW_INVENTORY");

        if (currentlyLow && (crossedBelowThreshold(previousQuantity, saved.getQuantity(), effectiveThreshold) || noPreviousNotification)) {
            eventPublisher.publishEvent(new LowInventoryEvent(saved.getId(), effectiveThreshold));
        }

        return toDTO(saved);
    }

    public void delete(Long id) {
        inventoryRepo.deleteById(id);
    }

    private InventoryDTO toDTO(Inventory i) {
        boolean lowStock = isLowStock(i);
        return InventoryDTO.builder().id(i.getId()).quantity(i.getQuantity()).reorderLevel(i.getReorderLevel())
                .productId(i.getProduct() != null ? i.getProduct().getId() : null)
                .productName(i.getProduct() != null ? i.getProduct().getName() : null)
                .sku(i.getProduct() != null ? i.getProduct().getSku() : null)
                .warehouseId(i.getWarehouse() != null ? i.getWarehouse().getId() : null)
                .warehouseName(i.getWarehouse() != null ? i.getWarehouse().getName() : null)
                .updatedAt(i.getUpdatedAt()).lowStock(lowStock).build();
    }

    private boolean isLowStock(Inventory inventory) {
        if (inventory.getQuantity() == null) {
            return false;
        }
        return inventory.getQuantity() <= resolveLowStockThreshold(inventory);
    }

    private int resolveLowStockThreshold(Inventory inventory) {
        Integer reorderLevelValue = inventory.getReorderLevel();
        int reorderLevel = reorderLevelValue == null ? 0 : reorderLevelValue;
        return Math.max(lowThreshold, reorderLevel);
    }

    private boolean crossedBelowThreshold(Integer previousQuantity, Integer currentQuantity, int threshold) {
        if (currentQuantity == null || currentQuantity > threshold) {
            return false;
        }
        return previousQuantity == null || previousQuantity > threshold;
    }
}
