package com.supplychain.dto;

import java.time.LocalDateTime;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ManagerNotificationDTO {

    private Long id;
    private String type;
    private String title;
    private String message;
    private String managerUsername;
    private String managerEmail;
    private Long inventoryId;
    private String productSku;
    private String productName;
    private Integer quantity;
    private Integer threshold;
    private boolean emailSent;
    private boolean read;
    private LocalDateTime createdAt;
}
