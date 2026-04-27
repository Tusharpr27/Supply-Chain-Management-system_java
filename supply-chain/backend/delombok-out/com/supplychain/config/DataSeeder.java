package com.supplychain.config;

import com.supplychain.entity.*;
import com.supplychain.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.*;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final SupplierRepository supplierRepository;
    private final WarehouseRepository warehouseRepository;
    private final ProductRepository productRepository;
    private final InventoryRepository inventoryRepository;
    private final VehicleRepository vehicleRepository;
    private final DriverRepository driverRepository;
    private final OrderRepository orderRepository;
    private final ShipmentRepository shipmentRepository;
    private final TrackingHistoryRepository trackingHistoryRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(String... args) {
        if (roleRepository.count() > 0) return;
        log.info("Seeding initial data...");

        // Create roles
        Role adminRole = roleRepository.save(Role.builder().name("ROLE_ADMIN").build());
        Role managerRole = roleRepository.save(Role.builder().name("ROLE_MANAGER").build());
        Role driverRole = roleRepository.save(Role.builder().name("ROLE_DRIVER").build());

        // Create users
        userRepository.save(User.builder()
                .username("admin").password(passwordEncoder.encode("admin123"))
                .fullName("System Administrator").email("admin@supplychain.com")
                .active(true).roles(new HashSet<>(Arrays.asList(adminRole))).build());
        userRepository.save(User.builder()
                .username("manager").password(passwordEncoder.encode("manager123"))
                .fullName("Warehouse Manager").email("manager@supplychain.com")
                .active(true).roles(new HashSet<>(Arrays.asList(managerRole))).build());
        userRepository.save(User.builder()
                .username("driver1").password(passwordEncoder.encode("driver123"))
                .fullName("John Driver").email("john@supplychain.com")
                .active(true).roles(new HashSet<>(Arrays.asList(driverRole))).build());

        // Suppliers
        Supplier s1 = supplierRepository.save(Supplier.builder().name("TechParts Inc").contactPerson("Alice Johnson")
                .email("alice@techparts.com").phone("+1-555-0101").address("123 Industrial Ave").city("Detroit").country("USA").active(true).build());
        Supplier s2 = supplierRepository.save(Supplier.builder().name("Global Electronics").contactPerson("Bob Smith")
                .email("bob@globalelec.com").phone("+1-555-0102").address("456 Tech Blvd").city("Austin").country("USA").active(true).build());
        Supplier s3 = supplierRepository.save(Supplier.builder().name("EuroParts GmbH").contactPerson("Klaus Mueller")
                .email("klaus@europarts.de").phone("+49-30-12345").address("Industriestr. 78").city("Berlin").country("Germany").active(true).build());

        // Warehouses
        Warehouse w1 = warehouseRepository.save(Warehouse.builder().name("Central Hub Warehouse").location("100 Logistics Way")
                .city("Chicago").country("USA").capacity(50000).managerName("Sarah Connor").active(true).build());
        Warehouse w2 = warehouseRepository.save(Warehouse.builder().name("East Coast Distribution Center").location("200 Harbor Rd")
                .city("New York").country("USA").capacity(35000).managerName("Mike Torres").active(true).build());
        Warehouse w3 = warehouseRepository.save(Warehouse.builder().name("West Coast Hub").location("300 Pacific Ave")
                .city("Los Angeles").country("USA").capacity(40000).managerName("Jenny Park").active(true).build());

        // Products
        Product p1 = productRepository.save(Product.builder().sku("ELEC-001").name("Laptop Computer").description("15-inch Business Laptop")
                .category("Electronics").unitPrice(899.99).unit("piece").supplier(s2).active(true).build());
        Product p2 = productRepository.save(Product.builder().sku("ELEC-002").name("Wireless Mouse").description("Ergonomic Wireless Mouse")
                .category("Electronics").unitPrice(29.99).unit("piece").supplier(s2).active(true).build());
        Product p3 = productRepository.save(Product.builder().sku("PART-001").name("Engine Component A").description("Heavy Duty Engine Part")
                .category("Auto Parts").unitPrice(450.00).unit("piece").supplier(s1).active(true).build());
        Product p4 = productRepository.save(Product.builder().sku("PART-002").name("Hydraulic Pump").description("Industrial Hydraulic Pump")
                .category("Industrial").unitPrice(1200.00).unit("piece").supplier(s3).active(true).build());
        Product p5 = productRepository.save(Product.builder().sku("ELEC-003").name("USB-C Hub").description("7-port USB-C Hub")
                .category("Electronics").unitPrice(49.99).unit("piece").supplier(s2).active(true).build());

        // Inventory
        inventoryRepository.save(Inventory.builder().product(p1).warehouse(w1).quantity(150).reorderLevel(20).build());
        inventoryRepository.save(Inventory.builder().product(p2).warehouse(w1).quantity(500).reorderLevel(50).build());
        inventoryRepository.save(Inventory.builder().product(p3).warehouse(w2).quantity(75).reorderLevel(10).build());
        inventoryRepository.save(Inventory.builder().product(p4).warehouse(w3).quantity(8).reorderLevel(10).build());
        inventoryRepository.save(Inventory.builder().product(p5).warehouse(w1).quantity(200).reorderLevel(30).build());
        inventoryRepository.save(Inventory.builder().product(p1).warehouse(w2).quantity(80).reorderLevel(15).build());
        inventoryRepository.save(Inventory.builder().product(p2).warehouse(w3).quantity(5).reorderLevel(20).build());

        // Vehicles
        Vehicle v1 = vehicleRepository.save(Vehicle.builder().licensePlate("TRK-001").type("TRUCK").make("Volvo").model("FH16")
                .year(2022).capacity(20000.0).status("AVAILABLE").active(true).build());
        Vehicle v2 = vehicleRepository.save(Vehicle.builder().licensePlate("VAN-002").type("VAN").make("Ford").model("Transit")
                .year(2023).capacity(3500.0).status("AVAILABLE").active(true).build());
        Vehicle v3 = vehicleRepository.save(Vehicle.builder().licensePlate("TRK-003").type("TRUCK").make("Mercedes").model("Actros")
                .year(2021).capacity(18000.0).status("IN_USE").active(true).build());

        // Drivers
        Driver d1 = driverRepository.save(Driver.builder().name("James Wilson").licenseNumber("DL-WI-98765").phone("+1-555-2001")
                .email("james.w@company.com").status("AVAILABLE").vehicle(v1).active(true).build());
        Driver d2 = driverRepository.save(Driver.builder().name("Maria Garcia").licenseNumber("DL-GA-54321").phone("+1-555-2002")
                .email("maria.g@company.com").status("ON_TRIP").vehicle(v3).active(true).build());
        driverRepository.save(Driver.builder().name("Robert Chen").licenseNumber("DL-CH-11223").phone("+1-555-2003")
                .email("robert.c@company.com").status("AVAILABLE").vehicle(v2).active(true).build());

        // Orders
        Order o1 = orderRepository.save(Order.builder().orderNumber("ORD-2024-001").status("DELIVERED")
                .expectedDelivery(LocalDateTime.now().minusDays(2)).totalAmount(5399.94)
                .shippingAddress("100 Logistics Way, Chicago, IL").supplier(s2).warehouse(w1).notes("Urgent delivery").build());
        Order o2 = orderRepository.save(Order.builder().orderNumber("ORD-2024-002").status("SHIPPED")
                .expectedDelivery(LocalDateTime.now().plusDays(1)).totalAmount(9600.00)
                .shippingAddress("200 Harbor Rd, New York, NY").supplier(s3).warehouse(w2).build());
        orderRepository.save(Order.builder().orderNumber("ORD-2024-003").status("PROCESSING")
                .expectedDelivery(LocalDateTime.now().plusDays(5)).totalAmount(1499.70)
                .shippingAddress("300 Pacific Ave, Los Angeles, CA").supplier(s2).warehouse(w3).build());
        orderRepository.save(Order.builder().orderNumber("ORD-2024-004").status("PENDING")
                .expectedDelivery(LocalDateTime.now().plusDays(7)).totalAmount(3600.00)
                .shippingAddress("100 Logistics Way, Chicago, IL").supplier(s1).warehouse(w1).build());

        // Shipments
        Shipment sh1 = shipmentRepository.save(Shipment.builder().trackingNumber("TRK-2024-0001").status("DELIVERED")
                .dispatchDate(LocalDateTime.now().minusDays(5)).estimatedArrival(LocalDateTime.now().minusDays(2))
                .actualArrival(LocalDateTime.now().minusDays(2)).origin("Detroit, MI").destination("Chicago, IL")
                .order(o1).vehicle(v1).driver(d1).build());
        Shipment sh2 = shipmentRepository.save(Shipment.builder().trackingNumber("TRK-2024-0002").status("IN_TRANSIT")
                .dispatchDate(LocalDateTime.now().minusDays(2)).estimatedArrival(LocalDateTime.now().plusDays(1))
                .origin("Berlin, Germany").destination("New York, NY").order(o2).vehicle(v3).driver(d2).build());

        // Tracking history
        addTracking(sh1, "Detroit, MI",    "PICKED_UP",  "Package picked up from supplier",        42.3314, -83.0458, LocalDateTime.now().minusDays(5));
        addTracking(sh1, "Toledo, OH",     "IN_TRANSIT", "In transit via highway",                 41.6639, -83.5552, LocalDateTime.now().minusDays(4));
        addTracking(sh1, "Chicago, IL",    "DELIVERED",  "Package delivered successfully",          41.8781, -87.6298, LocalDateTime.now().minusDays(2));
        addTracking(sh2, "Berlin, Germany","PICKED_UP",  "Package picked up from EuroParts GmbH",  52.5200,  13.4050, LocalDateTime.now().minusDays(2));
        addTracking(sh2, "Frankfurt Airport","IN_TRANSIT","Cleared customs, loading on aircraft",   50.0379,   8.5622, LocalDateTime.now().minusDays(1));

        log.info("✅ Seeding complete! Login: admin/admin123 | manager/manager123 | driver1/driver123");
    }

    private void addTracking(Shipment s, String loc, String status, String desc, double lat, double lng, LocalDateTime time) {
        TrackingHistory th = TrackingHistory.builder()
                .shipment(s).location(loc).status(status).description(desc).latitude(lat).longitude(lng).build();
        th.setTimestamp(time);
        trackingHistoryRepository.save(th);
    }
}
