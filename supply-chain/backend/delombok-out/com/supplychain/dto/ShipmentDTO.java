package com.supplychain.dto;

import lombok.*;
import java.time.LocalDateTime;
import java.util.*;


// ========== SHIPMENT DTO ==========
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class ShipmentDTO {
    private Long id;
    private String trackingNumber;
    private String status;
    private LocalDateTime dispatchDate;
    private LocalDateTime estimatedArrival;
    private LocalDateTime actualArrival;
    private String origin;
    private String destination;
    private String notes;
    private Long orderId;
    private String orderNumber;
    private Long vehicleId;
    private String vehiclePlate;
    private Long driverId;
    private String driverName;
    private List<TrackingHistoryDTO> trackingHistory;
    private LocalDateTime createdAt;
}
