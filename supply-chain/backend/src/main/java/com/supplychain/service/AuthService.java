package com.supplychain.service;

import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.supplychain.dto.AuthResponse;
import com.supplychain.dto.LoginRequest;
import com.supplychain.dto.RegisterRequest;
import com.supplychain.entity.Role;
import com.supplychain.entity.User;
import com.supplychain.repository.RoleRepository;
import com.supplychain.repository.UserRepository;
import com.supplychain.security.JwtUtils;

import lombok.RequiredArgsConstructor;

// ========== AUTH SERVICE ==========
@Service
@RequiredArgsConstructor
public class AuthService {

    private final AuthenticationManager authManager;
    private final JwtUtils jwtUtils;
    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;

    public AuthResponse login(LoginRequest request) {
        try {
            authManager.authenticate(
                    new UsernamePasswordAuthenticationToken(request.getUsername(), request.getPassword())
            );
        } catch (BadCredentialsException e) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid username or password");
        } catch (Exception e) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication failed");
        }
        User user = userRepository.findByUsername(request.getUsername())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not found"));
        return toAuthResponse(user);
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String username = normalize(request.getUsername());
        String password = request.getPassword();
        String fullName = normalize(request.getFullName());
        String email = normalize(request.getEmail());
        String phone = normalize(request.getPhone());

        if (username == null || password == null || fullName == null || email == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Username, password, full name and email are required");
        }
        if (userRepository.existsByUsername(username)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Username already exists");
        }
        if (userRepository.existsByEmail(email)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Email already exists");
        }

        Set<Role> roles = resolveRoles(request.getRoles());

        User user = User.builder()
                .username(username)
                .password(passwordEncoder.encode(password))
                .fullName(fullName)
                .email(email)
                .phone(phone)
                .active(true)
                .roles(roles)
                .build();

        userRepository.save(user);
        return toAuthResponse(user);
    }

    private Set<Role> resolveRoles(List<String> requestedRoles) {
        if (requestedRoles == null || requestedRoles.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "At least one role is required");
        }

        Set<Role> roles = new HashSet<>();
        for (String requestedRole : requestedRoles) {
            String normalizedRole = normalizeRole(requestedRole);
            if (!"ROLE_MANAGER".equals(normalizedRole) && !"ROLE_DRIVER".equals(normalizedRole)) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Only manager or driver roles are allowed");
            }
            Role role = roleRepository.findByName(normalizedRole)
                    .orElseGet(() -> roleRepository.save(Role.builder().name(normalizedRole).build()));
            roles.add(role);
        }
        return roles;
    }

    private String normalizeRole(String role) {
        String normalized = normalize(role);
        if (normalized == null) {
            return null;
        }
        String upper = normalized.toUpperCase(Locale.ROOT);
        return upper.startsWith("ROLE_") ? upper : "ROLE_" + upper;
    }

    private String normalize(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    private AuthResponse toAuthResponse(User user) {
        String token = jwtUtils.generateToken(user.getUsername());
        List<String> roles = user.getRoles().stream().map(Role::getName).collect(Collectors.toList());
        return AuthResponse.builder()
                .token(token)
                .username(user.getUsername())
                .fullName(user.getFullName())
                .roles(roles)
                .build();
    }
}
