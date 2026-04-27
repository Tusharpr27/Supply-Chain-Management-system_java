package com.supplychain.dto;

import lombok.*;
import java.time.LocalDateTime;
import java.util.*;


// ========== INVENTORY DTO ==========
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class InventoryDTO {
    private Long id;
    private Integer quantity;
    private Integer reorderLevel;
    private Long productId;
    private String productName;
    private String sku;
    private Long warehouseId;
    private String warehouseName;
    private LocalDateTime updatedAt;
    private boolean lowStock;
}
