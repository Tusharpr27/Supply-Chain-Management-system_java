package com.supplychain.service;

import com.supplychain.dto.*;
import com.supplychain.entity.*;
import com.supplychain.repository.*;
import com.supplychain.security.JwtUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;


// ========== INVENTORY SERVICE ==========
@Service
@RequiredArgsConstructor
@Transactional
public class InventoryService {
    private final InventoryRepository inventoryRepo;
    private final ProductRepository productRepo;
    private final WarehouseRepository warehouseRepo;

    public List<InventoryDTO> findAll() { return inventoryRepo.findAll().stream().map(this::toDTO).collect(Collectors.toList()); }

    public List<InventoryDTO> findLowStock() { return inventoryRepo.findLowStockItems().stream().map(this::toDTO).collect(Collectors.toList()); }

    public InventoryDTO save(InventoryDTO dto) {
        Inventory inv = dto.getId() != null ? inventoryRepo.findById(dto.getId()).orElse(new Inventory()) : new Inventory();
        inv.setQuantity(dto.getQuantity()); inv.setReorderLevel(dto.getReorderLevel());
        if (dto.getProductId() != null) inv.setProduct(productRepo.findById(dto.getProductId()).orElseThrow());
        if (dto.getWarehouseId() != null) inv.setWarehouse(warehouseRepo.findById(dto.getWarehouseId()).orElseThrow());
        return toDTO(inventoryRepo.save(inv));
    }

    public void delete(Long id) { inventoryRepo.deleteById(id); }

    private InventoryDTO toDTO(Inventory i) {
        boolean lowStock = i.getReorderLevel() != null && i.getQuantity() != null && i.getQuantity() <= i.getReorderLevel();
        return InventoryDTO.builder().id(i.getId()).quantity(i.getQuantity()).reorderLevel(i.getReorderLevel())
                .productId(i.getProduct() != null ? i.getProduct().getId() : null)
                .productName(i.getProduct() != null ? i.getProduct().getName() : null)
                .sku(i.getProduct() != null ? i.getProduct().getSku() : null)
                .warehouseId(i.getWarehouse() != null ? i.getWarehouse().getId() : null)
                .warehouseName(i.getWarehouse() != null ? i.getWarehouse().getName() : null)
                .updatedAt(i.getUpdatedAt()).lowStock(lowStock).build();
    }
}
