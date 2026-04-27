package com.supplychain.dto;

import lombok.*;
import java.time.LocalDateTime;
import java.util.*;


// ========== DASHBOARD DTO ==========
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class DashboardStats {
    private Long totalOrders;
    private Long pendingOrders;
    private Long activeShipments;
    private Long deliveredShipments;
    private Long totalProducts;
    private Long totalSuppliers;
    private Long totalWarehouses;
    private Long lowStockItems;
    private Long availableVehicles;
    private Long availableDrivers;
}
