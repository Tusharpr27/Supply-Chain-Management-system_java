package com.supplychain.config;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.HashSet;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import com.supplychain.entity.Driver;
import com.supplychain.entity.Inventory;
import com.supplychain.entity.Order;
import com.supplychain.entity.Product;
import com.supplychain.entity.Role;
import com.supplychain.entity.Shipment;
import com.supplychain.entity.Supplier;
import com.supplychain.entity.TrackingHistory;
import com.supplychain.entity.User;
import com.supplychain.entity.Vehicle;
import com.supplychain.entity.Warehouse;
import com.supplychain.repository.DriverRepository;
import com.supplychain.repository.InventoryRepository;
import com.supplychain.repository.OrderRepository;
import com.supplychain.repository.ProductRepository;
import com.supplychain.repository.RoleRepository;
import com.supplychain.repository.ShipmentRepository;
import com.supplychain.repository.SupplierRepository;
import com.supplychain.repository.TrackingHistoryRepository;
import com.supplychain.repository.UserRepository;
import com.supplychain.repository.VehicleRepository;
import com.supplychain.repository.WarehouseRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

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

    @Value("${app.seed.manager.email:manager@supplychain.com}")
    private String managerSeedEmail;

    @Override
    @Transactional
    public void run(String... args) {
        if (roleRepository.count() > 0) {
            return;
        }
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
                .fullName("Warehouse Manager").email(managerSeedEmail)
                .active(true).roles(new HashSet<>(Arrays.asList(managerRole))).build());
        userRepository.save(User.builder()
                .username("driver1").password(passwordEncoder.encode("driver123"))
                .fullName("Arjun Sharma").email("arjun@supplychain.com")
                .active(true).roles(new HashSet<>(Arrays.asList(driverRole))).build());

        // Suppliers
        Supplier s1 = supplierRepository.save(Supplier.builder().name("TechParts India Pvt Ltd").contactPerson("Aarav Mehta")
                .email("aarav@techpartsindia.com").phone("+91-98765-0101").address("123 MIDC Industrial Area").city("Pune").country("India").active(true).build());
        Supplier s2 = supplierRepository.save(Supplier.builder().name("Global Electronics India").contactPerson("Priya Verma")
                .email("priya@globalelectronics.in").phone("+91-98765-0102").address("456 Electronic City Phase 1").city("Bengaluru").country("India").active(true).build());
        Supplier s3 = supplierRepository.save(Supplier.builder().name("Bharat Auto Components").contactPerson("Rohan Kulkarni")
                .email("rohan@bharatauto.in").phone("+91-98765-0103").address("78 GIDC Estate").city("Ahmedabad").country("India").active(true).build());

        // Warehouses
        Warehouse w1 = warehouseRepository.save(Warehouse.builder().name("Mumbai Central Warehouse").location("100 Logistics Park Rd")
                .city("Mumbai").country("India").capacity(50000).managerName("Neha Iyer").active(true).build());
        Warehouse w2 = warehouseRepository.save(Warehouse.builder().name("Delhi NCR Distribution Center").location("200 Transport Nagar")
                .city("Gurugram").country("India").capacity(35000).managerName("Vikram Singh").active(true).build());
        Warehouse w3 = warehouseRepository.save(Warehouse.builder().name("South India Fulfillment Hub").location("300 ORR Logistics Corridor")
                .city("Hyderabad").country("India").capacity(40000).managerName("Kavya Reddy").active(true).build());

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
        Driver d1 = driverRepository.save(Driver.builder().name("Arjun Sharma").licenseNumber("DL-MH-98765").phone("+91-90000-2001")
                .email("arjun.sharma@company.com").status("AVAILABLE").vehicle(v1).active(true).build());
        Driver d2 = driverRepository.save(Driver.builder().name("Meera Nair").licenseNumber("DL-KA-54321").phone("+91-90000-2002")
                .email("meera.nair@company.com").status("ON_TRIP").vehicle(v3).active(true).build());
        driverRepository.save(Driver.builder().name("Ravi Patel").licenseNumber("DL-GJ-11223").phone("+91-90000-2003")
                .email("ravi.patel@company.com").status("AVAILABLE").vehicle(v2).active(true).build());

        // Orders
        Order o1 = orderRepository.save(Order.builder().orderNumber("ORD-2024-001").status("DELIVERED")
                .expectedDelivery(LocalDateTime.now().minusDays(2)).totalAmount(5399.94)
                .shippingAddress("100 Logistics Park Rd, Andheri, Mumbai").supplier(s2).warehouse(w1).notes("Urgent delivery").build());
        Order o2 = orderRepository.save(Order.builder().orderNumber("ORD-2024-002").status("SHIPPED")
                .expectedDelivery(LocalDateTime.now().plusDays(1)).totalAmount(9600.00)
                .shippingAddress("200 Transport Nagar, Gurugram, Haryana").supplier(s3).warehouse(w2).build());
        orderRepository.save(Order.builder().orderNumber("ORD-2024-003").status("PROCESSING")
                .expectedDelivery(LocalDateTime.now().plusDays(5)).totalAmount(1499.70)
                .shippingAddress("300 ORR Logistics Corridor, Hyderabad, Telangana").supplier(s2).warehouse(w3).build());
        orderRepository.save(Order.builder().orderNumber("ORD-2024-004").status("PENDING")
                .expectedDelivery(LocalDateTime.now().plusDays(7)).totalAmount(3600.00)
                .shippingAddress("100 Logistics Park Rd, Andheri, Mumbai").supplier(s1).warehouse(w1).build());

        // Shipments
        Shipment sh1 = shipmentRepository.save(Shipment.builder().trackingNumber("TRK-2024-0001").status("DELIVERED")
                .dispatchDate(LocalDateTime.now().minusDays(5)).estimatedArrival(LocalDateTime.now().minusDays(2))
                .actualArrival(LocalDateTime.now().minusDays(2)).origin("Pune, Maharashtra").destination("Mumbai, Maharashtra")
                .order(o1).vehicle(v1).driver(d1).build());
        Shipment sh2 = shipmentRepository.save(Shipment.builder().trackingNumber("TRK-2024-0002").status("IN_TRANSIT")
                .dispatchDate(LocalDateTime.now().minusDays(2)).estimatedArrival(LocalDateTime.now().plusDays(1))
                .origin("Ahmedabad, Gujarat").destination("Gurugram, Haryana").order(o2).vehicle(v3).driver(d2).build());

        // Tracking history
        addTracking(sh1, "Pune, Maharashtra", "PICKED_UP", "Package picked up from supplier", 18.5204, 73.8567, LocalDateTime.now().minusDays(5));
        addTracking(sh1, "Lonavala, Maharashtra", "IN_TRANSIT", "In transit via expressway", 18.7546, 73.4062, LocalDateTime.now().minusDays(4));
        addTracking(sh1, "Mumbai, Maharashtra", "DELIVERED", "Package delivered successfully", 19.0760, 72.8777, LocalDateTime.now().minusDays(2));
        addTracking(sh2, "Ahmedabad, Gujarat", "PICKED_UP", "Package picked up from Bharat Auto Components", 23.0225, 72.5714, LocalDateTime.now().minusDays(2));
        addTracking(sh2, "Jaipur, Rajasthan", "IN_TRANSIT", "In transit via NH48", 26.9124, 75.7873, LocalDateTime.now().minusDays(1));

        log.info("✅ Seeding complete! Login: admin/admin123 | manager/manager123 | driver1/driver123");
    }

    private void addTracking(Shipment s, String loc, String status, String desc, double lat, double lng, LocalDateTime time) {
        TrackingHistory th = TrackingHistory.builder()
                .shipment(s).location(loc).status(status).description(desc).latitude(lat).longitude(lng).build();
        th.setTimestamp(time);
        trackingHistoryRepository.save(th);
    }
}
