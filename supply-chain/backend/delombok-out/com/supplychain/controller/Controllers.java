package com.supplychain.controller;

import com.supplychain.dto.*;
import com.supplychain.service.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

// ========== AUTH CONTROLLER ==========
@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
class AuthController {
    private final AuthService authService;

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }
}

// ========== DASHBOARD CONTROLLER ==========
@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
class DashboardController {
    private final DashboardService dashboardService;

    @GetMapping("/stats")
    public ResponseEntity<DashboardStats> getStats() {
        return ResponseEntity.ok(dashboardService.getStats());
    }
}

// ========== SUPPLIER CONTROLLER ==========
@RestController
@RequestMapping("/api/suppliers")
@RequiredArgsConstructor
class SupplierController {
    private final SupplierService supplierService;

    @GetMapping
    public ResponseEntity<List<SupplierDTO>> findAll() { return ResponseEntity.ok(supplierService.findAll()); }

    @GetMapping("/{id}")
    public ResponseEntity<SupplierDTO> findById(@PathVariable Long id) { return ResponseEntity.ok(supplierService.findById(id)); }

    @PostMapping
    public ResponseEntity<SupplierDTO> create(@RequestBody SupplierDTO dto) { return ResponseEntity.status(HttpStatus.CREATED).body(supplierService.create(dto)); }

    @PutMapping("/{id}")
    public ResponseEntity<SupplierDTO> update(@PathVariable Long id, @RequestBody SupplierDTO dto) { return ResponseEntity.ok(supplierService.update(id, dto)); }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) { supplierService.delete(id); return ResponseEntity.noContent().build(); }
}

// ========== WAREHOUSE CONTROLLER ==========
@RestController
@RequestMapping("/api/warehouses")
@RequiredArgsConstructor
class WarehouseController {
    private final WarehouseService warehouseService;

    @GetMapping
    public ResponseEntity<List<WarehouseDTO>> findAll() { return ResponseEntity.ok(warehouseService.findAll()); }

    @GetMapping("/{id}")
    public ResponseEntity<WarehouseDTO> findById(@PathVariable Long id) { return ResponseEntity.ok(warehouseService.findById(id)); }

    @PostMapping
    public ResponseEntity<WarehouseDTO> create(@RequestBody WarehouseDTO dto) { return ResponseEntity.status(HttpStatus.CREATED).body(warehouseService.create(dto)); }

    @PutMapping("/{id}")
    public ResponseEntity<WarehouseDTO> update(@PathVariable Long id, @RequestBody WarehouseDTO dto) { return ResponseEntity.ok(warehouseService.update(id, dto)); }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) { warehouseService.delete(id); return ResponseEntity.noContent().build(); }
}

// ========== PRODUCT CONTROLLER ==========
@RestController
@RequestMapping("/api/products")
@RequiredArgsConstructor
class ProductController {
    private final ProductService productService;

    @GetMapping
    public ResponseEntity<List<ProductDTO>> findAll() { return ResponseEntity.ok(productService.findAll()); }

    @GetMapping("/{id}")
    public ResponseEntity<ProductDTO> findById(@PathVariable Long id) { return ResponseEntity.ok(productService.findById(id)); }

    @PostMapping
    public ResponseEntity<ProductDTO> create(@RequestBody ProductDTO dto) { return ResponseEntity.status(HttpStatus.CREATED).body(productService.create(dto)); }

    @PutMapping("/{id}")
    public ResponseEntity<ProductDTO> update(@PathVariable Long id, @RequestBody ProductDTO dto) { return ResponseEntity.ok(productService.update(id, dto)); }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) { productService.delete(id); return ResponseEntity.noContent().build(); }
}

// ========== INVENTORY CONTROLLER ==========
@RestController
@RequestMapping("/api/inventory")
@RequiredArgsConstructor
class InventoryController {
    private final InventoryService inventoryService;

    @GetMapping
    public ResponseEntity<List<InventoryDTO>> findAll() { return ResponseEntity.ok(inventoryService.findAll()); }

    @GetMapping("/low-stock")
    public ResponseEntity<List<InventoryDTO>> findLowStock() { return ResponseEntity.ok(inventoryService.findLowStock()); }

    @PostMapping
    public ResponseEntity<InventoryDTO> save(@RequestBody InventoryDTO dto) { return ResponseEntity.ok(inventoryService.save(dto)); }

    @PutMapping("/{id}")
    public ResponseEntity<InventoryDTO> update(@PathVariable Long id, @RequestBody InventoryDTO dto) {
        dto.setId(id);
        return ResponseEntity.ok(inventoryService.save(dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) { inventoryService.delete(id); return ResponseEntity.noContent().build(); }
}

// ========== ORDER CONTROLLER ==========
@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
class OrderController {
    private final OrderService orderService;

    @GetMapping
    public ResponseEntity<List<OrderDTO>> findAll() { return ResponseEntity.ok(orderService.findAll()); }

    @GetMapping("/{id}")
    public ResponseEntity<OrderDTO> findById(@PathVariable Long id) { return ResponseEntity.ok(orderService.findById(id)); }

    @PostMapping
    public ResponseEntity<OrderDTO> create(@RequestBody CreateOrderRequest req) { return ResponseEntity.status(HttpStatus.CREATED).body(orderService.create(req)); }

    @PatchMapping("/{id}/status")
    public ResponseEntity<OrderDTO> updateStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        return ResponseEntity.ok(orderService.updateStatus(id, body.get("status")));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) { orderService.delete(id); return ResponseEntity.noContent().build(); }
}

// ========== VEHICLE CONTROLLER ==========
@RestController
@RequestMapping("/api/vehicles")
@RequiredArgsConstructor
class VehicleController {
    private final VehicleService vehicleService;

    @GetMapping
    public ResponseEntity<List<VehicleDTO>> findAll() { return ResponseEntity.ok(vehicleService.findAll()); }

    @GetMapping("/{id}")
    public ResponseEntity<VehicleDTO> findById(@PathVariable Long id) { return ResponseEntity.ok(vehicleService.findById(id)); }

    @PostMapping
    public ResponseEntity<VehicleDTO> create(@RequestBody VehicleDTO dto) { return ResponseEntity.status(HttpStatus.CREATED).body(vehicleService.create(dto)); }

    @PutMapping("/{id}")
    public ResponseEntity<VehicleDTO> update(@PathVariable Long id, @RequestBody VehicleDTO dto) { return ResponseEntity.ok(vehicleService.update(id, dto)); }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) { vehicleService.delete(id); return ResponseEntity.noContent().build(); }
}

// ========== DRIVER CONTROLLER ==========
@RestController
@RequestMapping("/api/drivers")
@RequiredArgsConstructor
class DriverController {
    private final DriverService driverService;

    @GetMapping
    public ResponseEntity<List<DriverDTO>> findAll() { return ResponseEntity.ok(driverService.findAll()); }

    @GetMapping("/{id}")
    public ResponseEntity<DriverDTO> findById(@PathVariable Long id) { return ResponseEntity.ok(driverService.findById(id)); }

    @PostMapping
    public ResponseEntity<DriverDTO> create(@RequestBody DriverDTO dto) { return ResponseEntity.status(HttpStatus.CREATED).body(driverService.create(dto)); }

    @PutMapping("/{id}")
    public ResponseEntity<DriverDTO> update(@PathVariable Long id, @RequestBody DriverDTO dto) { return ResponseEntity.ok(driverService.update(id, dto)); }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) { driverService.delete(id); return ResponseEntity.noContent().build(); }
}

// ========== SHIPMENT CONTROLLER ==========
@RestController
@RequestMapping("/api/shipments")
@RequiredArgsConstructor
class ShipmentController {
    private final ShipmentService shipmentService;

    @GetMapping
    public ResponseEntity<List<ShipmentDTO>> findAll() { return ResponseEntity.ok(shipmentService.findAll()); }

    @GetMapping("/{id}")
    public ResponseEntity<ShipmentDTO> findById(@PathVariable Long id) { return ResponseEntity.ok(shipmentService.findById(id)); }

    @GetMapping("/track/{trackingNumber}")
    public ResponseEntity<ShipmentDTO> findByTrackingNumber(@PathVariable String trackingNumber) {
        return ResponseEntity.ok(shipmentService.findByTrackingNumber(trackingNumber));
    }

    @PostMapping
    public ResponseEntity<ShipmentDTO> create(@RequestBody CreateShipmentRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(shipmentService.create(req));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<ShipmentDTO> updateStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        return ResponseEntity.ok(shipmentService.updateStatus(id, body.get("status")));
    }

    @PostMapping("/{id}/tracking")
    public ResponseEntity<TrackingHistoryDTO> addTracking(@PathVariable Long id, @RequestBody AddTrackingRequest req) {
        return ResponseEntity.ok(shipmentService.addTracking(id, req));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) { shipmentService.delete(id); return ResponseEntity.noContent().build(); }
}
