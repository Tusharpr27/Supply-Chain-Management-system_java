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


// ========== WAREHOUSE SERVICE ==========
@Service
@RequiredArgsConstructor
@Transactional
public class WarehouseService {
    private final WarehouseRepository repo;

    public List<WarehouseDTO> findAll() { return repo.findAll().stream().map(this::toDTO).collect(Collectors.toList()); }

    public WarehouseDTO findById(Long id) { return toDTO(repo.findById(id).orElseThrow()); }

    public WarehouseDTO create(WarehouseDTO dto) {
        Warehouse w = Warehouse.builder().name(dto.getName()).location(dto.getLocation())
                .city(dto.getCity()).country(dto.getCountry()).capacity(dto.getCapacity())
                .managerName(dto.getManagerName()).active(true).build();
        return toDTO(repo.save(w));
    }

    public WarehouseDTO update(Long id, WarehouseDTO dto) {
        Warehouse w = repo.findById(id).orElseThrow();
        w.setName(dto.getName()); w.setLocation(dto.getLocation());
        w.setCity(dto.getCity()); w.setCountry(dto.getCountry());
        w.setCapacity(dto.getCapacity()); w.setManagerName(dto.getManagerName());
        return toDTO(repo.save(w));
    }

    public void delete(Long id) { Warehouse w = repo.findById(id).orElseThrow(); w.setActive(false); repo.save(w); }

    private WarehouseDTO toDTO(Warehouse w) {
        return WarehouseDTO.builder().id(w.getId()).name(w.getName()).location(w.getLocation())
                .city(w.getCity()).country(w.getCountry()).capacity(w.getCapacity())
                .managerName(w.getManagerName()).active(w.isActive()).createdAt(w.getCreatedAt()).build();
    }
}
