package com.supplychain.dto;

import lombok.*;
import java.time.LocalDateTime;
import java.util.*;


// ========== ORDER DTOs ==========
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class OrderDTO {
    private Long id;
    private String orderNumber;
    private String status;
    private LocalDateTime orderDate;
    private LocalDateTime expectedDelivery;
    private Double totalAmount;
    private String shippingAddress;
    private String notes;
    private Long supplierId;
    private String supplierName;
    private Long warehouseId;
    private String warehouseName;
    private List<OrderItemDTO> items;
    private LocalDateTime createdAt;
}
