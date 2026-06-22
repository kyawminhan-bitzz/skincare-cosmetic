package com.hmi.skincare_cosmetic.controller;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;

import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import com.hmi.skincare_cosmetic.entity.Order;
import com.hmi.skincare_cosmetic.entity.Payment;
import com.hmi.skincare_cosmetic.security.JwtUtil;

import jakarta.servlet.http.HttpServletResponse;

@RestController
@RequestMapping("/sse")
@CrossOrigin(origins = "*", allowedHeaders = "*", methods = {RequestMethod.GET, RequestMethod.OPTIONS})
public class SSENotificationController {

    private final JwtUtil jwtUtil;
    private final Map<String, SseEmitter> emitters = new ConcurrentHashMap<>();
    private final ScheduledExecutorService heartbeatScheduler = Executors.newSingleThreadScheduledExecutor();

    public SSENotificationController(JwtUtil jwtUtil) {
        this.jwtUtil = jwtUtil;
        
        // Start heartbeat for all connected clients (every 30 seconds)
        heartbeatScheduler.scheduleAtFixedRate(() -> {
            emitters.forEach((id, emitter) -> {
                try {
                    emitter.send(SseEmitter.event()
                        .name("heartbeat")
                        .data(Map.of("timestamp", LocalDateTime.now().toString())));
                    System.out.println("❤️ Heartbeat sent to: " + id);
                } catch (IOException e) {
                    System.out.println("❌ Heartbeat failed for: " + id);
                    emitters.remove(id);
                }
            });
        }, 30, 30, TimeUnit.SECONDS);
    }

    @GetMapping(value = "/subscribe", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public SseEmitter subscribe(
            @RequestParam String adminId,
            @RequestParam(required = false) String token,
            HttpServletResponse response) {
        
        // Set CORS headers specifically for EventSource
        response.setHeader("Access-Control-Allow-Origin", "http://localhost:5173");
        response.setHeader("Access-Control-Allow-Credentials", "true");
        response.setHeader("Cache-Control", "no-cache");
        response.setHeader("Connection", "keep-alive");
        response.setHeader("X-Accel-Buffering", "no"); // Disable proxy buffering
        
        System.out.println("🔌 SSE Connection attempt from admin: " + adminId);
        
        // ✅ Validate token (required for security)
        boolean isValidAdmin = false;
        if (token != null && !token.isEmpty()) {
            try {
                String email = jwtUtil.extractEmail(token);
                String role = jwtUtil.extractRole(token);
                if ("ADMIN".equals(role)) {
                    isValidAdmin = true;
                    System.out.println("✅ SSE token validated for admin: " + email);
                } else {
                    System.out.println("❌ Not an admin role: " + role);
                }
            } catch (Exception e) {
                System.err.println("❌ Invalid token for SSE: " + e.getMessage());
            }
        }
        
        // Only allow admin connections
        if (!isValidAdmin) {
            System.out.println("❌ SSE connection rejected - not admin");
            SseEmitter errorEmitter = new SseEmitter();
            try {
                errorEmitter.send(SseEmitter.event()
                    .name("error")
                    .data(Map.of("message", "Unauthorized: Admin access required")));
                errorEmitter.complete();
            } catch (IOException e) {
                // Ignore
            }
            return errorEmitter;
        }
        
        // Remove existing emitter for this admin if exists
        if (emitters.containsKey(adminId)) {
            SseEmitter oldEmitter = emitters.remove(adminId);
            try {
                oldEmitter.complete();
            } catch (Exception e) {
                // Ignore
            }
        }
        
        SseEmitter emitter = new SseEmitter(0L); // No timeout
        
        emitter.onCompletion(() -> {
            System.out.println("🔌 SSE connection completed for: " + adminId);
            emitters.remove(adminId);
        });
        
        emitter.onTimeout(() -> {
            System.out.println("⏰ SSE timeout for: " + adminId);
            emitters.remove(adminId);
        });
        
        emitter.onError((e) -> {
            System.err.println("❌ SSE error for " + adminId + ": " + e.getMessage());
            emitters.remove(adminId);
        });
        
        emitters.put(adminId, emitter);
        
        // Send initial connection success message
        try {
            emitter.send(SseEmitter.event()
                .name("connected")
                .data(Map.of("status", "connected", "adminId", adminId, "timestamp", LocalDateTime.now().toString())));
            System.out.println("✅ SSE client connected: " + adminId);
        } catch (IOException e) {
            System.err.println("❌ Failed to send connected event: " + e.getMessage());
            emitters.remove(adminId);
        }
        
        return emitter;
    }
    
    // Optional: Endpoint to check if server is alive
    @GetMapping("/status")
    public Map<String, Object> getStatus() {
        return Map.of(
            "status", "online",
            "activeConnections", emitters.size(),
            "timestamp", LocalDateTime.now().toString()
        );
    }
    
    // Optional: Endpoint to manually disconnect a client
    @DeleteMapping("/disconnect")
    public Map<String, String> disconnect(@RequestParam String adminId) {
        SseEmitter emitter = emitters.remove(adminId);
        if (emitter != null) {
            try {
                emitter.complete();
            } catch (Exception e) {
                // Ignore
            }
            return Map.of("message", "Disconnected: " + adminId);
        }
        return Map.of("message", "Not found: " + adminId);
    }

    private void sendNotification(Map<String, Object> notification) {
        System.out.println("📤 Sending notification to " + emitters.size() + " clients");
        
        emitters.forEach((id, emitter) -> {
            try {
                emitter.send(SseEmitter.event()
                    .name("notification")
                    .data(notification));
                System.out.println("📤 Notification sent to: " + id);
            } catch (IOException e) {
                System.err.println("❌ Failed to send to: " + id + " - " + e.getMessage());
                emitters.remove(id);
            }
        });
    }

    public void notifyNewOrder(Order order) {
        System.out.println("🆕 New order notification: #" + order.getId());
        
        Map<String, Object> notification = Map.of(
            "type", "NEW_ORDER",
            "title", "📦 New Order!",
            "message", String.format("Order #%d from %s - Total: %.0f Ks", 
                order.getId(), order.getCustomerName(), order.getTotalPrice()),
            "orderId", order.getId(),
            "timestamp", LocalDateTime.now().toString(),
            "read", false
        );
        sendNotification(notification);
    }

    public void notifyNewPayment(Payment payment, Order order) {
        System.out.println("💰 New payment notification: #" + payment.getId());
        
        Map<String, Object> notification = Map.of(
            "type", "NEW_PAYMENT",
            "title", "💰 Payment Received!",
            "message", String.format("Payment of %.0f Ks for Order #%d from %s",
                payment.getAmount(), order.getId(), order.getCustomerName()),
            "paymentId", payment.getId(),
            "orderId", order.getId(),
            "timestamp", LocalDateTime.now().toString(),
            "read", false
        );
        sendNotification(notification);
    }
    
    // Clean up method for graceful shutdown
    public void shutdown() {
        heartbeatScheduler.shutdown();
        emitters.forEach((id, emitter) -> {
            try {
                emitter.complete();
            } catch (Exception e) {
                // Ignore
            }
        });
        emitters.clear();
        System.out.println("🔌 SSE Controller shutdown complete");
    }
}