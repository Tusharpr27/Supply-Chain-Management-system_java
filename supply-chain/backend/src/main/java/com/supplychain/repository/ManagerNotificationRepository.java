package com.supplychain.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.supplychain.entity.ManagerNotification;

@Repository
public interface ManagerNotificationRepository extends JpaRepository<ManagerNotification, Long> {

    List<ManagerNotification> findByManagerUsernameOrderByCreatedAtDesc(String managerUsername);

    List<ManagerNotification> findByManagerUsernameAndReadFalseOrderByCreatedAtDesc(String managerUsername);

    long countByManagerUsernameAndReadFalse(String managerUsername);

    boolean existsByInventoryIdAndType(Long inventoryId, String type);
}
