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


// ========== AUTH SERVICE ==========
@Service
@RequiredArgsConstructor
public class AuthService {
    private final AuthenticationManager authManager;
    private final JwtUtils jwtUtils;
    private final UserRepository userRepository;

    public AuthResponse login(LoginRequest request) {
        try {
            authManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getUsername(), request.getPassword())
            );
        } catch (BadCredentialsException e) {
            throw new RuntimeException("Invalid username or password");
        } catch (Exception e) {
            throw new RuntimeException("Authentication failed: " + e.getMessage());
        }
        User user = userRepository.findByUsername(request.getUsername())
            .orElseThrow(() -> new RuntimeException("User not found"));
        String token = jwtUtils.generateToken(user.getUsername());
        List<String> roles = user.getRoles().stream()
            .map(r -> r.getName()).collect(Collectors.toList());
        return AuthResponse.builder()
            .token(token)
            .username(user.getUsername())
            .fullName(user.getFullName())
            .roles(roles)
            .build();
    }
}
