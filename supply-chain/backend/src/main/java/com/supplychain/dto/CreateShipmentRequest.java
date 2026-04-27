package com.supplychain.dto;

import lombok.*;
import java.time.LocalDateTime;
import java.util.*;


@Data @NoArgsConstructor @AllArgsConstructor
public class CreateShipmentRequest {
    private Long orderId;
    private Long vehicleId;
    private Long driverId;
    private LocalDateTime estimatedArrival;
    private String origin;
    private String destination;
    private String notes;
}
