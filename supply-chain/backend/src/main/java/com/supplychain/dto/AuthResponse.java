package com.supplychain.dto;

import lombok.*;
import java.time.LocalDateTime;
import java.util.*;


@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class AuthResponse {
    private String token;
    private String username;
    private String fullName;
    private List<String> roles;
}
