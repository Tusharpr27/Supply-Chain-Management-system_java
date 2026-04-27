package com.supplychain.dto;

import lombok.*;
import java.time.LocalDateTime;
import java.util.*;


// ========== TRACKING DTO ==========
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class TrackingHistoryDTO {
    private Long id;
    private String location;
    private String status;
    private String description;
    private Double latitude;
    private Double longitude;
    private LocalDateTime timestamp;
    private Long shipmentId;
}
