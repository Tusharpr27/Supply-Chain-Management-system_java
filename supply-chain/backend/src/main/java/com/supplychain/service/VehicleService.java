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


// ========== VEHICLE SERVICE ==========
@Service
@RequiredArgsConstructor
@Transactional
public class VehicleService {
    private final VehicleRepository repo;

    public List<VehicleDTO> findAll() { return repo.findAll().stream().map(this::toDTO).collect(Collectors.toList()); }

    public VehicleDTO findById(Long id) { return toDTO(repo.findById(id).orElseThrow()); }

    public VehicleDTO create(VehicleDTO dto) {
        Vehicle v = Vehicle.builder().licensePlate(dto.getLicensePlate()).type(dto.getType())
                .make(dto.getMake()).model(dto.getModel()).year(dto.getYear())
                .capacity(dto.getCapacity()).status("AVAILABLE").active(true).build();
        return toDTO(repo.save(v));
    }

    public VehicleDTO update(Long id, VehicleDTO dto) {
        Vehicle v = repo.findById(id).orElseThrow();
        v.setType(dto.getType()); v.setMake(dto.getMake()); v.setModel(dto.getModel());
        v.setYear(dto.getYear()); v.setCapacity(dto.getCapacity()); v.setStatus(dto.getStatus());
        return toDTO(repo.save(v));
    }

    public void delete(Long id) { Vehicle v = repo.findById(id).orElseThrow(); v.setActive(false); repo.save(v); }

    private VehicleDTO toDTO(Vehicle v) {
        return VehicleDTO.builder().id(v.getId()).licensePlate(v.getLicensePlate()).type(v.getType())
                .make(v.getMake()).model(v.getModel()).year(v.getYear()).capacity(v.getCapacity())
                .status(v.getStatus()).active(v.isActive()).createdAt(v.getCreatedAt()).build();
    }
}
