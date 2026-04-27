package com.supplychain.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import java.util.*;


// ========== TRACKING HISTORY ==========
@Entity
@Table(name = "tracking_history")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class TrackingHistory {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String location;
    private String status;
    private String description;
    private Double latitude;
    private Double longitude;
    private LocalDateTime timestamp;

    @ManyToOne
    @JoinColumn(name = "shipment_id")
    private Shipment shipment;

    @PrePersist
    public void prePersist() { if (timestamp == null) timestamp = LocalDateTime.now(); }
}
