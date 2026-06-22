package com.hmi.skincare_cosmetic.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.hmi.skincare_cosmetic.entity.Payment;

public interface PaymentRepository extends JpaRepository<Payment, Long> {
    
    Optional<Payment> findByOrderId(Long orderId);
    
    List<Payment> findByStatus(String status);
    
    List<Payment> findByUserId(Long userId);
    
    Optional<Payment> findByTransactionId(String transactionId);
    
    boolean existsByOrderId(Long orderId);
    
    long countByStatus(String status);
    
    //Fetch payments with order data
    @Query("SELECT p FROM Payment p LEFT JOIN FETCH p.order")
    List<Payment> findAllWithOrders();
    
    //Find by id with order data
    @Query("SELECT p FROM Payment p LEFT JOIN FETCH p.order WHERE p.id = :id")
    Optional<Payment> findByIdWithOrder(@Param("id") Long id);
}