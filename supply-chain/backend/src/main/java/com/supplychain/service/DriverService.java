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


// ========== DRIVER SERVICE ==========
@Service
@RequiredArgsConstructor
@Transactional
public class DriverService {
    private final DriverRepository driverRepo;
    private final VehicleRepository vehicleRepo;

    public List<DriverDTO> findAll() { return driverRepo.findAll().stream().map(this::toDTO).collect(Collectors.toList()); }

    public DriverDTO findById(Long id) { return toDTO(driverRepo.findById(id).orElseThrow()); }

    public DriverDTO create(DriverDTO dto) {
        Vehicle vehicle = dto.getVehicleId() != null ? vehicleRepo.findById(dto.getVehicleId()).orElse(null) : null;
        Driver d = Driver.builder().name(dto.getName()).licenseNumber(dto.getLicenseNumber())
                .phone(dto.getPhone()).email(dto.getEmail()).status("AVAILABLE")
                .vehicle(vehicle).active(true).build();
        return toDTO(driverRepo.save(d));
    }

    public DriverDTO update(Long id, DriverDTO dto) {
        Driver d = driverRepo.findById(id).orElseThrow();
        Vehicle vehicle = dto.getVehicleId() != null ? vehicleRepo.findById(dto.getVehicleId()).orElse(null) : null;
        d.setName(dto.getName()); d.setPhone(dto.getPhone()); d.setEmail(dto.getEmail());
        d.setStatus(dto.getStatus()); d.setVehicle(vehicle);
        return toDTO(driverRepo.save(d));
    }

    public void delete(Long id) { Driver d = driverRepo.findById(id).orElseThrow(); d.setActive(false); driverRepo.save(d); }

    private DriverDTO toDTO(Driver d) {
        return DriverDTO.builder().id(d.getId()).name(d.getName()).licenseNumber(d.getLicenseNumber())
                .phone(d.getPhone()).email(d.getEmail()).status(d.getStatus()).active(d.isActive())
                .vehicleId(d.getVehicle() != null ? d.getVehicle().getId() : null)
                .vehiclePlate(d.getVehicle() != null ? d.getVehicle().getLicensePlate() : null)
                .createdAt(d.getCreatedAt()).build();
    }
}
