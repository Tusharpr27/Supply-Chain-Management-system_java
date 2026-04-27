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


// ========== ORDER SERVICE ==========
@Service
@RequiredArgsConstructor
@Transactional
public class OrderService {
    private final OrderRepository orderRepo;
    private final SupplierRepository supplierRepo;
    private final WarehouseRepository warehouseRepo;
    private final ProductRepository productRepo;

    public List<OrderDTO> findAll() { return orderRepo.findAll().stream().map(this::toDTO).collect(Collectors.toList()); }

    public OrderDTO findById(Long id) { return toDTO(orderRepo.findById(id).orElseThrow()); }

    public OrderDTO create(CreateOrderRequest req) {
        String orderNum = "ORD-" + LocalDateTime.now().getYear() + "-" + String.format("%04d", orderRepo.count() + 1);
        Order order = Order.builder().orderNumber(orderNum).status("PENDING")
                .expectedDelivery(req.getExpectedDelivery()).shippingAddress(req.getShippingAddress()).notes(req.getNotes())
                .supplier(req.getSupplierId() != null ? supplierRepo.findById(req.getSupplierId()).orElse(null) : null)
                .warehouse(req.getWarehouseId() != null ? warehouseRepo.findById(req.getWarehouseId()).orElse(null) : null)
                .build();

        List<OrderItem> items = new ArrayList<>();
        double total = 0;
        if (req.getItems() != null) {
            for (OrderItemDTO i : req.getItems()) {
                Product p = productRepo.findById(i.getProductId()).orElseThrow();
                double tp = p.getUnitPrice() * i.getQuantity();
                total += tp;
                items.add(OrderItem.builder().product(p).quantity(i.getQuantity())
                        .unitPrice(p.getUnitPrice()).totalPrice(tp).order(order).build());
            }
        }
        order.setTotalAmount(total);
        order.setItems(items);
        return toDTO(orderRepo.save(order));
    }

    public OrderDTO updateStatus(Long id, String status) {
        Order o = orderRepo.findById(id).orElseThrow();
        o.setStatus(status);
        return toDTO(orderRepo.save(o));
    }

    public void delete(Long id) { orderRepo.deleteById(id); }

    private OrderDTO toDTO(Order o) {
        List<OrderItemDTO> items = o.getItems() != null ? o.getItems().stream().map(i ->
                OrderItemDTO.builder().id(i.getId()).productId(i.getProduct() != null ? i.getProduct().getId() : null)
                        .productName(i.getProduct() != null ? i.getProduct().getName() : null)
                        .quantity(i.getQuantity()).unitPrice(i.getUnitPrice()).totalPrice(i.getTotalPrice()).build()
        ).collect(Collectors.toList()) : List.of();

        return OrderDTO.builder().id(o.getId()).orderNumber(o.getOrderNumber()).status(o.getStatus())
                .orderDate(o.getOrderDate()).expectedDelivery(o.getExpectedDelivery()).totalAmount(o.getTotalAmount())
                .shippingAddress(o.getShippingAddress()).notes(o.getNotes())
                .supplierId(o.getSupplier() != null ? o.getSupplier().getId() : null)
                .supplierName(o.getSupplier() != null ? o.getSupplier().getName() : null)
                .warehouseId(o.getWarehouse() != null ? o.getWarehouse().getId() : null)
                .warehouseName(o.getWarehouse() != null ? o.getWarehouse().getName() : null)
                .items(items).createdAt(o.getCreatedAt()).build();
    }
}
