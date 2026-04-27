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


// ========== SHIPMENT SERVICE ==========
@Service
@RequiredArgsConstructor
@Transactional
public class ShipmentService {
    private final ShipmentRepository shipmentRepo;
    private final OrderRepository orderRepo;
    private final VehicleRepository vehicleRepo;
    private final DriverRepository driverRepo;
    private final TrackingHistoryRepository trackingRepo;

    public List<ShipmentDTO> findAll() { return shipmentRepo.findAll().stream().map(this::toDTO).collect(Collectors.toList()); }

    public ShipmentDTO findById(Long id) { return toDTO(shipmentRepo.findById(id).orElseThrow()); }

    public ShipmentDTO findByTrackingNumber(String trackingNumber) {
        return toDTO(shipmentRepo.findByTrackingNumber(trackingNumber).orElseThrow(() -> new RuntimeException("Tracking number not found")));
    }

    public ShipmentDTO create(CreateShipmentRequest req) {
        String trackNum = "TRK-" + LocalDateTime.now().getYear() + "-" + String.format("%04d", shipmentRepo.count() + 1);
        Order order = req.getOrderId() != null ? orderRepo.findById(req.getOrderId()).orElse(null) : null;
        Vehicle vehicle = req.getVehicleId() != null ? vehicleRepo.findById(req.getVehicleId()).orElse(null) : null;
        Driver driver = req.getDriverId() != null ? driverRepo.findById(req.getDriverId()).orElse(null) : null;

        Shipment s = Shipment.builder().trackingNumber(trackNum).status("PREPARING")
                .dispatchDate(LocalDateTime.now()).estimatedArrival(req.getEstimatedArrival())
                .origin(req.getOrigin()).destination(req.getDestination()).notes(req.getNotes())
                .order(order).vehicle(vehicle).driver(driver).build();

        if (order != null) { order.setStatus("SHIPPED"); orderRepo.save(order); }
        if (vehicle != null) { vehicle.setStatus("IN_USE"); vehicleRepo.save(vehicle); }
        if (driver != null) { driver.setStatus("ON_TRIP"); driverRepo.save(driver); }

        return toDTO(shipmentRepo.save(s));
    }

    public ShipmentDTO updateStatus(Long id, String status) {
        Shipment s = shipmentRepo.findById(id).orElseThrow();
        s.setStatus(status);
        if ("DELIVERED".equals(status)) {
            s.setActualArrival(LocalDateTime.now());
            if (s.getOrder() != null) { s.getOrder().setStatus("DELIVERED"); orderRepo.save(s.getOrder()); }
            if (s.getVehicle() != null) { s.getVehicle().setStatus("AVAILABLE"); vehicleRepo.save(s.getVehicle()); }
            if (s.getDriver() != null) { s.getDriver().setStatus("AVAILABLE"); driverRepo.save(s.getDriver()); }
        }
        return toDTO(shipmentRepo.save(s));
    }

    public TrackingHistoryDTO addTracking(Long shipmentId, AddTrackingRequest req) {
        Shipment s = shipmentRepo.findById(shipmentId).orElseThrow();
        TrackingHistory th = TrackingHistory.builder().shipment(s).location(req.getLocation())
                .status(req.getStatus()).description(req.getDescription())
                .latitude(req.getLatitude()).longitude(req.getLongitude()).build();
        TrackingHistory saved = trackingRepo.save(th);
        return TrackingHistoryDTO.builder().id(saved.getId()).location(saved.getLocation())
                .status(saved.getStatus()).description(saved.getDescription())
                .latitude(saved.getLatitude()).longitude(saved.getLongitude())
                .timestamp(saved.getTimestamp()).shipmentId(shipmentId).build();
    }

    public void delete(Long id) { shipmentRepo.deleteById(id); }

    private ShipmentDTO toDTO(Shipment s) {
        List<TrackingHistoryDTO> history = s.getTrackingHistory() != null ? s.getTrackingHistory().stream()
                .sorted((a, b) -> b.getTimestamp().compareTo(a.getTimestamp()))
                .map(th -> TrackingHistoryDTO.builder().id(th.getId()).location(th.getLocation())
                        .status(th.getStatus()).description(th.getDescription())
                        .latitude(th.getLatitude()).longitude(th.getLongitude())
                        .timestamp(th.getTimestamp()).shipmentId(s.getId()).build())
                .collect(Collectors.toList()) : List.of();

        return ShipmentDTO.builder().id(s.getId()).trackingNumber(s.getTrackingNumber()).status(s.getStatus())
                .dispatchDate(s.getDispatchDate()).estimatedArrival(s.getEstimatedArrival())
                .actualArrival(s.getActualArrival()).origin(s.getOrigin()).destination(s.getDestination())
                .notes(s.getNotes())
                .orderId(s.getOrder() != null ? s.getOrder().getId() : null)
                .orderNumber(s.getOrder() != null ? s.getOrder().getOrderNumber() : null)
                .vehicleId(s.getVehicle() != null ? s.getVehicle().getId() : null)
                .vehiclePlate(s.getVehicle() != null ? s.getVehicle().getLicensePlate() : null)
                .driverId(s.getDriver() != null ? s.getDriver().getId() : null)
                .driverName(s.getDriver() != null ? s.getDriver().getName() : null)
                .trackingHistory(history).createdAt(s.getCreatedAt()).build();
    }
}
