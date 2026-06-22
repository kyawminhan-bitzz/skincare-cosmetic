package com.hmi.skincare_cosmetic.repository;

import com.hmi.skincare_cosmetic.entity.Order;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface OrderRepository extends JpaRepository<Order, Long> {
    
    List<Order> findByUserId(Long userId);
    
    List<Order> findByStatus(String status);
    
    List<Order> findTop10ByOrderByCreatedAtDesc();
    
    long countByStatus(String status);
    
    // ✅ NEW: Get orders by multiple statuses
    @Query("SELECT o FROM Order o WHERE o.status IN :statuses")
    List<Order> findByStatusIn(@Param("statuses") List<String> statuses);
    
    // ✅ NEW: Get total revenue directly from database
    @Query("SELECT COALESCE(SUM(o.totalPrice), 0) FROM Order o WHERE o.status IN :statuses")
    double sumTotalPriceByStatusIn(@Param("statuses") List<String> statuses);
}