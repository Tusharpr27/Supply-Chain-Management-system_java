package com.supplychain.dto;

import lombok.*;
import java.time.LocalDateTime;
import java.util.*;


// ========== WAREHOUSE DTO ==========
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class WarehouseDTO {
    private Long id;
    private String name;
    private String location;
    private String city;
    private String country;
    private Integer capacity;
    private String managerName;
    private boolean active;
    private LocalDateTime createdAt;
}
