package com.supplychain.dto;

import lombok.*;
import java.time.LocalDateTime;
import java.util.*;


// ========== DRIVER DTO ==========
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class DriverDTO {
    private Long id;
    private String name;
    private String licenseNumber;
    private String phone;
    private String email;
    private String status;
    private boolean active;
    private Long vehicleId;
    private String vehiclePlate;
    private LocalDateTime createdAt;
}
