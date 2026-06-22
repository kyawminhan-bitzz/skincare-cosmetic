package com.hmi.skincare_cosmetic.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.hmi.skincare_cosmetic.entity.Order;
import com.hmi.skincare_cosmetic.entity.OrderItem;
import com.hmi.skincare_cosmetic.entity.Payment;
import com.hmi.skincare_cosmetic.entity.Product;
import com.hmi.skincare_cosmetic.entity.User;
import com.hmi.skincare_cosmetic.service.OrderService;
import com.hmi.skincare_cosmetic.service.PaymentService;
import com.hmi.skincare_cosmetic.service.ProductService;
import com.hmi.skincare_cosmetic.service.UserService;

@RestController
@RequestMapping("/orders")
@CrossOrigin(origins = "*")
public class OrderController {

    private final OrderService orderService;
    private final PaymentService paymentService;
    private final UserService userService;
    private final ProductService productService;

    public OrderController(OrderService orderService, PaymentService paymentService, 
                           UserService userService, ProductService productService) {
        this.orderService = orderService;
        this.paymentService = paymentService;
        this.userService = userService;
        this.productService = productService;
    }
	// ==================== USER ENDPOINTS ====================
    
    @PostMapping("/create")
    public ResponseEntity<?> createOrder(@RequestBody Map<String, Object> payload) {
        try {
            System.out.println("=== RECEIVED ORDER ===");
            System.out.println("Payload: " + payload);
            
            // 1. Get User
            Map<String, Object> userMap = (Map<String, Object>) payload.get("user");
            Long userId = Long.valueOf(userMap.get("id").toString());
            User user = userService.findUserById(userId)
                .orElseThrow(() -> new RuntimeException("User not found: " + userId));
            System.out.println("User: " + user.getEmail());
            
            // 2. Create Order
            Order order = new Order();
            order.setCustomerName((String) payload.get("customerName"));
            order.setCustomerEmail((String) payload.get("customerEmail"));
            order.setCustomerPhone((String) payload.get("customerPhone"));
            order.setShippingAddress((String) payload.get("shippingAddress"));
            order.setPaymentMethod((String) payload.get("paymentMethod"));
            order.setOrderNote((String) payload.get("orderNote"));
            order.setTotalPrice(Float.valueOf(payload.get("totalPrice").toString()));
            order.setStatus("PENDING");
            order.setUser(user);
            
            // 3. Get Order Items
            List<Map<String, Object>> items = (List<Map<String, Object>>) payload.get("orderItems");
            List<OrderItem> orderItems = new java.util.ArrayList<>();
            
            for (Map<String, Object> itemMap : items) {
                Map<String, Object> productMap = (Map<String, Object>) itemMap.get("product");
                Long productId = Long.valueOf(productMap.get("id").toString());
                Product product = productService.findProductById(productId)
                    .orElseThrow(() -> new RuntimeException("Product not found: " + productId));
                
                OrderItem orderItem = new OrderItem();
                orderItem.setProduct(product);
                orderItem.setQuantity(Long.valueOf(itemMap.get("quantity").toString()));
                orderItem.setPrice(Float.valueOf(itemMap.get("price").toString()));
                orderItem.setOrder(order);
                orderItems.add(orderItem);
            }
            order.setOrderItems(orderItems);
            
            // 4. Save Order
            Order newOrder = orderService.createOrder(order);
            System.out.println("Order saved with ID: " + newOrder.getId());
            
            // 5. Create Payment
            Payment payment = new Payment();
            payment.setAmount(order.getTotalPrice());
            payment.setMethod(order.getPaymentMethod());
            payment.setStatus("PENDING");
            payment.setUser(user);
            payment.setOrder(newOrder);
            Payment savedPayment = paymentService.createPayment(payment);  // 🔥 Get saved payment
            System.out.println("Payment created for order: " + newOrder.getId());
            
            //CRITICAL: Set payment in order response
            newOrder.setPayment(savedPayment);
            
            return ResponseEntity.ok(newOrder);
            
        } catch (Exception e) {
            System.err.println("Error creating order: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/{orderId}")
    public ResponseEntity<Order> getOrderById(@PathVariable Long orderId) {
        Order order = orderService.findOrderById(orderId)
            .orElseThrow(() -> new RuntimeException("Order not found with id: " + orderId));
        return ResponseEntity.ok(order);
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<Order>> getOrdersByUserId(@PathVariable Long userId) {
        List<Order> orders = orderService.findOrdersByUserId(userId);
        return ResponseEntity.ok(orders);
    }

    @PutMapping("/{orderId}/cancel")
    public ResponseEntity<Order> cancelOrder(@PathVariable Long orderId) {
        Order updatedOrder = orderService.updateOrderStatus(orderId, "CANCELLED");
        return ResponseEntity.ok(updatedOrder);
    }
}