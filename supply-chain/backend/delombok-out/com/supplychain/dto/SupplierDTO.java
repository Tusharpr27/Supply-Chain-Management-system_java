package com.supplychain.dto;

import lombok.*;
import java.time.LocalDateTime;
import java.util.*;


// ========== SUPPLIER DTO ==========
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class SupplierDTO {
    private Long id;
    private String name;
    private String contactPerson;
    private String email;
    private String phone;
    private String address;
    private String city;
    private String country;
    private boolean active;
    private LocalDateTime createdAt;
}
