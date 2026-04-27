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


// ========== SUPPLIER SERVICE ==========
@Service
@RequiredArgsConstructor
@Transactional
public class SupplierService {
    private final SupplierRepository repo;

    public List<SupplierDTO> findAll() {
        return repo.findAll().stream().map(this::toDTO).collect(Collectors.toList());
    }

    public SupplierDTO findById(Long id) {
        return toDTO(repo.findById(id).orElseThrow(() -> new RuntimeException("Supplier not found")));
    }

    public SupplierDTO create(SupplierDTO dto) {
        Supplier s = Supplier.builder().name(dto.getName()).contactPerson(dto.getContactPerson())
                .email(dto.getEmail()).phone(dto.getPhone()).address(dto.getAddress())
                .city(dto.getCity()).country(dto.getCountry()).active(true).build();
        return toDTO(repo.save(s));
    }

    public SupplierDTO update(Long id, SupplierDTO dto) {
        Supplier s = repo.findById(id).orElseThrow();
        s.setName(dto.getName()); s.setContactPerson(dto.getContactPerson());
        s.setEmail(dto.getEmail()); s.setPhone(dto.getPhone());
        s.setAddress(dto.getAddress()); s.setCity(dto.getCity()); s.setCountry(dto.getCountry());
        return toDTO(repo.save(s));
    }

    public void delete(Long id) {
        Supplier s = repo.findById(id).orElseThrow();
        s.setActive(false);
        repo.save(s);
    }

    private SupplierDTO toDTO(Supplier s) {
        return SupplierDTO.builder().id(s.getId()).name(s.getName()).contactPerson(s.getContactPerson())
                .email(s.getEmail()).phone(s.getPhone()).address(s.getAddress())
                .city(s.getCity()).country(s.getCountry()).active(s.isActive()).createdAt(s.getCreatedAt()).build();
    }
}
