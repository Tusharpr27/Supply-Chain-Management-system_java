package com.supplychain.dto;

import lombok.*;
import java.time.LocalDateTime;
import java.util.*;


// ========== VEHICLE DTO ==========
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class VehicleDTO {
    private Long id;
    private String licensePlate;
    private String type;
    private String make;
    private String model;
    private Integer year;
    private Double capacity;
    private String status;
    private boolean active;
    private LocalDateTime createdAt;
}
