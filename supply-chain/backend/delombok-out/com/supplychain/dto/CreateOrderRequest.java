package com.supplychain.dto;

import lombok.*;
import java.time.LocalDateTime;
import java.util.*;


@Data @NoArgsConstructor @AllArgsConstructor
public class CreateOrderRequest {
    private Long supplierId;
    private Long warehouseId;
    private LocalDateTime expectedDelivery;
    private String shippingAddress;
    private String notes;
    private List<OrderItemDTO> items;
}
