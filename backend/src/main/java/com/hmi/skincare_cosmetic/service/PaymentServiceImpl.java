package com.hmi.skincare_cosmetic.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.annotation.Lazy;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.hmi.skincare_cosmetic.controller.SSENotificationController;
import com.hmi.skincare_cosmetic.entity.Order;
import com.hmi.skincare_cosmetic.entity.OrderItem;
import com.hmi.skincare_cosmetic.entity.Payment;
import com.hmi.skincare_cosmetic.entity.Product;
import com.hmi.skincare_cosmetic.repository.OrderRepository;
import com.hmi.skincare_cosmetic.repository.PaymentRepository;
import com.hmi.skincare_cosmetic.repository.ProductRepository;

@Service
@Transactional
public class PaymentServiceImpl implements PaymentService {

    private static final Logger log = LoggerFactory.getLogger(PaymentServiceImpl.class);
    
    private final PaymentRepository paymentRepository;
    private final OrderRepository orderRepository;
    private final ProductRepository productRepository; 
    private final EmailService emailService;
    private final SSENotificationController sseNotificationController;
    private final NotificationService notificationService;

    



 public PaymentServiceImpl(PaymentRepository paymentRepository, OrderRepository orderRepository,
			ProductRepository productRepository, EmailService emailService,
			SSENotificationController sseNotificationController, NotificationService notificationService) {
		super();
		this.paymentRepository = paymentRepository;
		this.orderRepository = orderRepository;
		this.productRepository = productRepository;
		this.emailService = emailService;
		this.sseNotificationController = sseNotificationController;
		this.notificationService = notificationService;
	}

// PaymentServiceImpl.java - createPayment မှာ ထည့်ပါ
    @Override
    public Payment createPayment(Payment payment) {
        payment.setStatus("PENDING");
        payment.setPaidAt(LocalDateTime.now());
        Payment savedPayment = paymentRepository.save(payment);
        
        Order order = payment.getOrder();
        if (order != null) {
            // 🔥 Send SSE notification AND save to history
            sseNotificationController.notifyNewPayment(savedPayment, order);
            notificationService.savePaymentNotification(savedPayment, order);  // Add this
        }
        
        return savedPayment;
    }

    @Override
    public Optional<Payment> getPaymentById(Long id) {
        return paymentRepository.findById(id);
    }

    @Override
    public Optional<Payment> getPaymentByOrderId(Long orderId) {
        return paymentRepository.findByOrderId(orderId);
    }

    @Override
    public List<Payment> getAllPayments() {
        return paymentRepository.findAll();
    }

    @Override
    public List<Payment> getPaymentsByStatus(String status) {
        return paymentRepository.findByStatus(status);
    }

    @Override
    public List<Payment> getPendingPayments() {
        return paymentRepository.findByStatus("PENDING");
    }

    @Override
    public Payment approvePayment(Long id, String adminNote, String transactionId) {
        log.info("=== APPROVING PAYMENT ===");
        log.info("Payment ID: {}", id);
        
        Payment payment = paymentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Payment not found with id: " + id));

        Order order = payment.getOrder();
        
        //STOCK DEDUCTION
        if (order != null && order.getOrderItems() != null) {
            log.info("=== UPDATING STOCK ===");
            for (OrderItem orderItem : order.getOrderItems()) {
                Product product = orderItem.getProduct();
                Long currentStock = product.getStock();
                Long orderedQuantity = orderItem.getQuantity();
                
                log.info("Product: {}, Current Stock: {}, Ordered: {}", 
                    product.getName(), currentStock, orderedQuantity);
                
                // Check if enough stock
                if (currentStock < orderedQuantity) {
                    throw new RuntimeException("Insufficient stock for product: " + product.getName() +
                            ". Available: " + currentStock + ", Requested: " + orderedQuantity);
                }
                
                // Deduct stock
                product.setStock(currentStock - orderedQuantity);
                productRepository.save(product);
                log.info("Stock updated for product: {}, New Stock: {}", product.getName(), product.getStock());
            }
        }

        payment.setStatus("SUCCESS");
        if (adminNote != null && !adminNote.isEmpty()) {
            payment.setAdminNote(adminNote);
        }
        if (transactionId != null && !transactionId.isEmpty()) {
            payment.setTransactionId(transactionId);
        }
        payment.setPaidAt(LocalDateTime.now());

        // Update order status
        if (order != null) {
            order.setStatus("CONFIRMED");
            orderRepository.save(order);
            log.info("Order status updated to CONFIRMED for order ID: {}", order.getId());
        }

        Payment savedPayment = paymentRepository.save(payment);
        
        // Send email notification
        try {
            if (order != null && order.getUser() != null && order.getUser().getEmail() != null) {
                log.info("Sending email to: {}", order.getUser().getEmail());
                emailService.sendPaymentSuccessEmail(
                    order.getUser().getEmail(),
                    order.getUser().getName(),
                    order,
                    savedPayment
                );
                log.info("Email sent successfully to: {}", order.getUser().getEmail());
            } else {
                log.warn("Cannot send email: User or email is null");
            }
        } catch (Exception e) {
            log.error("Failed to send email: {}", e.getMessage());
            e.printStackTrace();
        }
        
        log.info("Payment approved successfully");
        return savedPayment;
    }

    @Override
    public Payment uploadProof(Long paymentId, String proofImageUrl) {
        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() -> new RuntimeException("Payment not found with id: " + paymentId));

        payment.setProofImage(proofImageUrl);
        payment.setStatus("PENDING_VERIFICATION");

        return paymentRepository.save(payment);
    }

    @Override
    public Payment rejectPayment(Long id, String adminNote) {
        Payment payment = paymentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Payment not found with id: " + id));

        payment.setStatus("FAILED");
        if (adminNote != null && !adminNote.isEmpty()) {
            payment.setAdminNote(adminNote);
        }

        // Update order status
        Order order = payment.getOrder();
        if (order != null) {
            order.setStatus("CANCELLED");
            orderRepository.save(order);
        }

        return paymentRepository.save(payment);
    }

    @Override
    public Payment updatePaymentStatus(Long id, String status) {
        Payment payment = paymentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Payment not found with id: " + id));

        payment.setStatus(status);
        return paymentRepository.save(payment);
    }

    @Override
    public void deletePayment(Long id) {
        paymentRepository.deleteById(id);
    }

    @Override
    public long getTotalPayments() {
        return paymentRepository.count();
    }

    @Override
    public long getPendingPaymentsCount() {
        return paymentRepository.countByStatus("PENDING");
    }

    @Override
    public double getTotalSuccessAmount() {
        List<Payment> successPayments = paymentRepository.findByStatus("SUCCESS");
        return successPayments.stream()
                .mapToDouble(p -> p.getAmount() != null ? p.getAmount() : 0)
                .sum();
    }
}