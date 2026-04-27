package com.supplychain.dto;

import lombok.*;
import java.time.LocalDateTime;
import java.util.*;


@Data @NoArgsConstructor @AllArgsConstructor
public class AddTrackingRequest {
    private String location;
    private String status;
    private String description;
    private Double latitude;
    private Double longitude;
}
