package com.supplychain.service;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import com.supplychain.dto.ManagerNotificationDTO;
import com.supplychain.entity.Inventory;
import com.supplychain.entity.ManagerNotification;
import com.supplychain.entity.User;
import com.supplychain.repository.ManagerNotificationRepository;
import com.supplychain.repository.UserRepository;

import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class ManagerNotificationService {

    private static final String MANAGER_ROLE = "ROLE_MANAGER";

    private final UserRepository userRepository;
    private final ManagerNotificationRepository notificationRepository;
    private final ObjectProvider<JavaMailSender> mailSenderProvider;

    @Value("${app.notifications.email.enabled:false}")
    private boolean emailEnabled;

    @Value("${app.notifications.email.from:${spring.mail.username:no-reply@supplychain.local}}")
    private String fromEmail;

    @Value("${app.notifications.email.subject-prefix:[SupplyChain]}")
    private String subjectPrefix;

    @Value("${spring.mail.host:}")
    private String smtpHost;

    @Value("${spring.mail.port:0}")
    private int smtpPort;

    @Value("${spring.mail.username:}")
    private String smtpUsername;

    @PostConstruct
    public void validateEmailConfiguration() {
        if (!emailEnabled) {
            log.info("Low inventory email notifications are disabled.");
            return;
        }
        if (!isEmailConfigReady()) {
            log.warn("Low inventory email is enabled but SMTP config is incomplete. Set spring.mail.host, spring.mail.port, spring.mail.username, spring.mail.password.");
        } else {
            log.info("Low inventory email notifications enabled via SMTP host={} port={}", smtpHost, smtpPort);
        }
    }

    public void notifyManagersForLowInventory(Inventory inventory, int threshold) {
        List<User> managers = userRepository.findActiveUsersByRoleName(MANAGER_ROLE);
        if (managers.isEmpty()) {
            log.warn("No active managers found for low inventory alert. inventoryId={}", inventory.getId());
            return;
        }

        String productName = inventory.getProduct() != null ? inventory.getProduct().getName() : "Unknown Product";
        String sku = inventory.getProduct() != null ? inventory.getProduct().getSku() : "N/A";
        String warehouseName = inventory.getWarehouse() != null ? inventory.getWarehouse().getName() : "Unknown Warehouse";
        Integer quantity = inventory.getQuantity();

        String title = "Low Inventory Alert";
        String message = String.format(
                "Inventory is low for %s (SKU: %s) at %s. Current quantity: %d (threshold: %d).",
                productName, sku, warehouseName, quantity, threshold
        );

        for (User manager : managers) {
            boolean emailSent = sendLowInventoryEmail(manager, title, message);
            ManagerNotification notification = ManagerNotification.builder()
                    .type("LOW_INVENTORY")
                    .title(title)
                    .message(message)
                    .managerUsername(manager.getUsername())
                    .managerEmail(manager.getEmail())
                    .inventoryId(inventory.getId())
                    .productSku(sku)
                    .productName(productName)
                    .quantity(quantity)
                    .threshold(threshold)
                    .emailSent(emailSent)
                    .build();
            notificationRepository.save(notification);
        }
    }

    @Transactional(readOnly = true)
    public List<ManagerNotificationDTO> getManagerNotifications(String managerUsername, boolean unreadOnly) {
        List<ManagerNotification> items = unreadOnly
                ? notificationRepository.findByManagerUsernameAndReadFalseOrderByCreatedAtDesc(managerUsername)
                : notificationRepository.findByManagerUsernameOrderByCreatedAtDesc(managerUsername);
        return items.stream().map(this::toDTO).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public long getUnreadCount(String managerUsername) {
        return notificationRepository.countByManagerUsernameAndReadFalse(managerUsername);
    }

    public void markAsRead(Long notificationId) {
        ManagerNotification item = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new RuntimeException("Notification not found"));
        item.setRead(true);
        notificationRepository.save(item);
    }

    private boolean sendLowInventoryEmail(User manager, String title, String message) {
        if (!emailEnabled || !StringUtils.hasText(manager.getEmail())) {
            return false;
        }

        if (!isEmailConfigReady()) {
            return false;
        }

        JavaMailSender mailSender = mailSenderProvider.getIfAvailable();
        if (mailSender == null) {
            log.warn("Email enabled but JavaMailSender is unavailable. manager={}", manager.getUsername());
            return false;
        }

        try {
            SimpleMailMessage mail = new SimpleMailMessage();
            mail.setFrom(fromEmail);
            mail.setTo(manager.getEmail());
            mail.setSubject(subjectPrefix + " " + title);
            mail.setText(message);
            mailSender.send(mail);
            return true;
        } catch (MailException e) {
            log.warn("Failed to send low inventory email to {}: {}", manager.getEmail(), e.getMessage());
            return false;
        }
    }

    private boolean isEmailConfigReady() {
        return StringUtils.hasText(smtpHost) && smtpPort > 0 && StringUtils.hasText(smtpUsername);
    }

    private ManagerNotificationDTO toDTO(ManagerNotification item) {
        return ManagerNotificationDTO.builder()
                .id(item.getId())
                .type(item.getType())
                .title(item.getTitle())
                .message(item.getMessage())
                .managerUsername(item.getManagerUsername())
                .managerEmail(item.getManagerEmail())
                .inventoryId(item.getInventoryId())
                .productSku(item.getProductSku())
                .productName(item.getProductName())
                .quantity(item.getQuantity())
                .threshold(item.getThreshold())
                .emailSent(item.isEmailSent())
                .read(item.isRead())
                .createdAt(item.getCreatedAt())
                .build();
    }
}
