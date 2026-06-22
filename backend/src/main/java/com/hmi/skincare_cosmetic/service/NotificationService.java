package com.hmi.skincare_cosmetic.service;

import com.hmi.skincare_cosmetic.controller.SSENotificationController;
import com.hmi.skincare_cosmetic.entity.NotificationHistory;
import com.hmi.skincare_cosmetic.entity.Order;
import com.hmi.skincare_cosmetic.entity.Payment;
import com.hmi.skincare_cosmetic.repository.NotificationHistoryRepository;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class NotificationService {
    
    private final NotificationHistoryRepository notificationHistoryRepository;
    private final SSENotificationController sseController;
    
    public NotificationService(NotificationHistoryRepository notificationHistoryRepository,
                               SSENotificationController sseController) {
        this.notificationHistoryRepository = notificationHistoryRepository;
        this.sseController = sseController;
    }
    
    // Save New Order Notification
    public void saveOrderNotification(Order order) {
        NotificationHistory notif = new NotificationHistory();
        notif.setType("NEW_ORDER");
        notif.setTitle("📦 New Order!");
        notif.setMessage(String.format("Order #%d from %s - Total: %.0f Ks", 
            order.getId(), order.getCustomerName(), order.getTotalPrice()));
        notif.setOrderId(order.getId());
        notificationHistoryRepository.save(notif);
        
        // Send real-time SSE
        sseController.notifyNewOrder(order);
    }
    
    // Save New Payment Notification
    public void savePaymentNotification(Payment payment, Order order) {
        NotificationHistory notif = new NotificationHistory();
        notif.setType("NEW_PAYMENT");
        notif.setTitle("💰 Payment Received!");
        notif.setMessage(String.format("Payment of %.0f Ks for Order #%d from %s",
            payment.getAmount(), order.getId(), order.getCustomerName()));
        notif.setPaymentId(payment.getId());
        notif.setOrderId(order.getId());
        notificationHistoryRepository.save(notif);
        
        // Send real-time SSE
        sseController.notifyNewPayment(payment, order);
    }
    
    // Get all notifications
    public List<NotificationHistory> getAllNotifications() {
        return notificationHistoryRepository.findAllByOrderByCreatedAtDesc();
    }
    
    // Get unread count
    public long getUnreadCount() {
        return notificationHistoryRepository.countByIsReadFalse();
    }
    
    // Mark all as read
    public void markAllAsRead() {
        notificationHistoryRepository.markAllAsRead();
    }
}