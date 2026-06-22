package com.hmi.skincare_cosmetic.service;

import com.hmi.skincare_cosmetic.controller.SSENotificationController;
import com.hmi.skincare_cosmetic.entity.Order;
import com.hmi.skincare_cosmetic.entity.OrderItem;
import com.hmi.skincare_cosmetic.repository.OrderRepository;

import org.springframework.context.annotation.Lazy;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class OrderServiceImpl implements OrderService {
    
    private final OrderRepository orderRepository;
    private final SSENotificationController sseNotificationController;
    private final NotificationService notificationService;
    


 public OrderServiceImpl(OrderRepository orderRepository, SSENotificationController sseNotificationController,
			NotificationService notificationService) {
		super();
		this.orderRepository = orderRepository;
		this.sseNotificationController = sseNotificationController;
		this.notificationService = notificationService;
	}

// OrderServiceImpl.java - createOrder မှာ ထည့်ပါ
    @Override
    public Order createOrder(Order order) {
        if (order.getOrderItems() != null) {
            for (OrderItem item : order.getOrderItems()) {
                item.setOrder(order);
            }
        }
        Order savedOrder = orderRepository.save(order);
        
        // 🔥 Send SSE notification AND save to history
        sseNotificationController.notifyNewOrder(savedOrder);
        notificationService.saveOrderNotification(savedOrder);  // Add this
        
        return savedOrder;
    }
    
    @Override
    public Optional<Order> findOrderById(Long id) {
        return orderRepository.findById(id);
    }
    
    @Override
    public List<Order> findAllOrders() {
        return orderRepository.findAll();
    }
    
    @Override
    public List<Order> findOrdersByUserId(Long userId) {
        return orderRepository.findByUserId(userId);
    }
    
    @Override
    public List<Order> findOrdersByStatus(String status) {
        return orderRepository.findByStatus(status);
    }
    
    @Override
    public List<Order> getRecentOrders() {
        return orderRepository.findTop10ByOrderByCreatedAtDesc();
    }
    
    @Override
    public Order updateOrderStatus(Long id, String status) {
        Order order = orderRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Order not found with id: " + id));
        order.setStatus(status);
        return orderRepository.save(order);
    }
    
    @Override
    public void deleteOrder(Long id) {
        orderRepository.deleteById(id);
    }
    
    @Override
    public long getTotalOrders() {
        return orderRepository.count();
    }
    
    @Override
    public long getPendingOrders() {
        return orderRepository.countByStatus("PENDING");
    }
    
    @Override
    public double getTotalRevenue() {
        // ✅ Include BOTH CONFIRMED and DELIVERED orders
        List<Order> confirmedOrders = orderRepository.findByStatus("CONFIRMED");
        List<Order> deliveredOrders = orderRepository.findByStatus("DELIVERED");
        
        double confirmedTotal = confirmedOrders.stream()
            .mapToDouble(order -> order.getTotalPrice() != null ? order.getTotalPrice() : 0)
            .sum();
        
        double deliveredTotal = deliveredOrders.stream()
            .mapToDouble(order -> order.getTotalPrice() != null ? order.getTotalPrice() : 0)
            .sum();
        
        double total = confirmedTotal + deliveredTotal;
        
        System.out.println("💰 Revenue Calculation:");
        System.out.println("   Confirmed Orders: " + confirmedOrders.size() + " - Total: " + confirmedTotal);
        System.out.println("   Delivered Orders: " + deliveredOrders.size() + " - Total: " + deliveredTotal);
        System.out.println("   Total Revenue: " + total);
        
        return total;
    }
}