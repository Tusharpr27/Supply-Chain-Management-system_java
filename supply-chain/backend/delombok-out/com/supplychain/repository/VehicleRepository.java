package com.supplychain.repository;

import com.supplychain.entity.*;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.util.*;


@Repository
public interface VehicleRepository extends JpaRepository<Vehicle, Long> {
    List<Vehicle> findByActiveTrue();
    List<Vehicle> findByStatus(String status);
    Optional<Vehicle> findByLicensePlate(String licensePlate);
}
