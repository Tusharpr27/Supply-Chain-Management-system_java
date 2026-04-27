package com.supplychain.service;

import com.supplychain.dto.*;
import com.supplychain.entity.*;
import com.supplychain.repository.*;
import com.supplychain.security.JwtUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;


// ========== DASHBOARD SERVICE ==========
@Service
@RequiredArgsConstructor
public class DashboardService {
    private final OrderRepository orderRepo;
    private final ShipmentRepository shipmentRepo;
    private final ProductRepository productRepo;
    private final SupplierRepository supplierRepo;
    private final WarehouseRepository warehouseRepo;
    private final InventoryRepository inventoryRepo;
    private final VehicleRepository vehicleRepo;
    private final DriverRepository driverRepo;

    public DashboardStats getStats() {
        return DashboardStats.builder()
                .totalOrders(orderRepo.count())
                .pendingOrders(orderRepo.countByStatus("PENDING"))
                .activeShipments(shipmentRepo.countByStatus("IN_TRANSIT"))
                .deliveredShipments(shipmentRepo.countByStatus("DELIVERED"))
                .totalProducts(productRepo.count())
                .totalSuppliers(supplierRepo.count())
                .totalWarehouses(warehouseRepo.count())
                .lowStockItems((long) inventoryRepo.findLowStockItems().size())
                .availableVehicles((long) vehicleRepo.findByStatus("AVAILABLE").size())
                .availableDrivers((long) driverRepo.findByStatus("AVAILABLE").size())
                .build();
    }
}
