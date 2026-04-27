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


// ========== PRODUCT SERVICE ==========
@Service
@RequiredArgsConstructor
@Transactional
public class ProductService {
    private final ProductRepository productRepo;
    private final SupplierRepository supplierRepo;

    public List<ProductDTO> findAll() { return productRepo.findAll().stream().map(this::toDTO).collect(Collectors.toList()); }

    public ProductDTO findById(Long id) { return toDTO(productRepo.findById(id).orElseThrow()); }

    public ProductDTO create(ProductDTO dto) {
        Supplier supplier = dto.getSupplierId() != null ? supplierRepo.findById(dto.getSupplierId()).orElse(null) : null;
        Product p = Product.builder().sku(dto.getSku()).name(dto.getName()).description(dto.getDescription())
                .category(dto.getCategory()).unitPrice(dto.getUnitPrice()).unit(dto.getUnit())
                .supplier(supplier).active(true).build();
        return toDTO(productRepo.save(p));
    }

    public ProductDTO update(Long id, ProductDTO dto) {
        Product p = productRepo.findById(id).orElseThrow();
        Supplier supplier = dto.getSupplierId() != null ? supplierRepo.findById(dto.getSupplierId()).orElse(null) : null;
        p.setName(dto.getName()); p.setDescription(dto.getDescription());
        p.setCategory(dto.getCategory()); p.setUnitPrice(dto.getUnitPrice());
        p.setUnit(dto.getUnit()); p.setSupplier(supplier);
        return toDTO(productRepo.save(p));
    }

    public void delete(Long id) { Product p = productRepo.findById(id).orElseThrow(); p.setActive(false); productRepo.save(p); }

    private ProductDTO toDTO(Product p) {
        return ProductDTO.builder().id(p.getId()).sku(p.getSku()).name(p.getName()).description(p.getDescription())
                .category(p.getCategory()).unitPrice(p.getUnitPrice()).unit(p.getUnit()).active(p.isActive())
                .supplierId(p.getSupplier() != null ? p.getSupplier().getId() : null)
                .supplierName(p.getSupplier() != null ? p.getSupplier().getName() : null)
                .createdAt(p.getCreatedAt()).build();
    }
}
