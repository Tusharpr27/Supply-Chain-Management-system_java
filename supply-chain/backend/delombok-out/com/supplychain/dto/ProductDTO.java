package com.supplychain.dto;

import lombok.*;
import java.time.LocalDateTime;
import java.util.*;


// ========== PRODUCT DTO ==========
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class ProductDTO {
    private Long id;
    private String sku;
    private String name;
    private String description;
    private String category;
    private Double unitPrice;
    private String unit;
    private boolean active;
    private Long supplierId;
    private String supplierName;
    private LocalDateTime createdAt;
}
