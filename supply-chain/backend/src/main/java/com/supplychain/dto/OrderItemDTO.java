package com.supplychain.dto;

import lombok.*;
import java.time.LocalDateTime;
import java.util.*;


@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class OrderItemDTO {
    private Long id;
    private Long productId;
    private String productName;
    private Integer quantity;
    private Double unitPrice;
    private Double totalPrice;
}
