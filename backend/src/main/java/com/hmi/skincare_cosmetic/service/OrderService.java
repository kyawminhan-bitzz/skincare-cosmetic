package com.hmi.skincare_cosmetic.service;

import com.hmi.skincare_cosmetic.entity.Order;
import java.util.List;
import java.util.Optional;

public interface OrderService {
    
    // Create
    Order createOrder(Order order);
    
    // Read
    Optional<Order> findOrderById(Long id);
    List<Order> findAllOrders();
    List<Order> findOrdersByUserId(Long userId);
    List<Order> findOrdersByStatus(String status);
    List<Order> getRecentOrders();
    
    // Update
    Order updateOrderStatus(Long id, String status);
    
    // Delete
    void deleteOrder(Long id);
    
    // Stats
    long getTotalOrders();
    long getPendingOrders();
    double getTotalRevenue();
}