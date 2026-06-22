package com.hmi.skincare_cosmetic.service;

import java.util.List;
import java.util.Optional;

import com.hmi.skincare_cosmetic.entity.Payment;

public interface PaymentService {
    
    Payment createPayment(Payment payment);
    
    Optional<Payment> getPaymentById(Long id);
    
    Optional<Payment> getPaymentByOrderId(Long orderId);
    
    List<Payment> getAllPayments();
    
    List<Payment> getPaymentsByStatus(String status);
    
    List<Payment> getPendingPayments();
    
    Payment approvePayment(Long id, String adminNote, String transactionId);
    
    Payment rejectPayment(Long id, String adminNote);
    
    Payment updatePaymentStatus(Long id, String status);
    
    Payment uploadProof(Long paymentId, String proofImageUrl);
    
    void deletePayment(Long id);
    
    // Stats
    long getTotalPayments();
    long getPendingPaymentsCount();
    double getTotalSuccessAmount();
}