package com.hmi.skincare_cosmetic.controller;

import java.io.IOException;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import com.hmi.skincare_cosmetic.entity.Payment;
import com.hmi.skincare_cosmetic.service.FileService;
import com.hmi.skincare_cosmetic.service.PaymentService;

@RestController
@RequestMapping("/payments")
@CrossOrigin(origins = "*")
public class PaymentController {

    private final PaymentService paymentService;
    private final FileService fileService;

    public PaymentController(PaymentService paymentService, FileService fileService) {
        this.paymentService = paymentService;
        this.fileService = fileService;
    }

    @GetMapping
    public ResponseEntity<List<Payment>> getAllPayments() {
        return ResponseEntity.ok(paymentService.getAllPayments());
    }
    
    @PostMapping(value = "/upload-proof", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Payment> uploadProof(
            @RequestParam Long paymentId,
            @RequestPart("proofImage") MultipartFile proofImage) throws IOException {
        
        String imageUrl = fileService.saveProofImage(proofImage);
        Payment payment = paymentService.uploadProof(paymentId, imageUrl);
        return ResponseEntity.ok(payment);
    }

    @GetMapping("/pending")
    public ResponseEntity<List<Payment>> getPendingPayments() {
        return ResponseEntity.ok(paymentService.getPendingPayments());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Payment> getPaymentById(@PathVariable Long id) {
        Payment payment = paymentService.getPaymentById(id)
            .orElseThrow(() -> new RuntimeException("Payment not found with id: " + id));
        return ResponseEntity.ok(payment);
    }

    @GetMapping("/order/{orderId}")
    public ResponseEntity<Payment> getPaymentByOrderId(@PathVariable Long orderId) {
        Payment payment = paymentService.getPaymentByOrderId(orderId)
            .orElseThrow(() -> new RuntimeException("Payment not found for order: " + orderId));
        return ResponseEntity.ok(payment);
    }

    @PutMapping("/{id}/approve")
    public ResponseEntity<Payment> approvePayment(
            @PathVariable Long id,
            @RequestParam(required = false) String adminNote,
            @RequestParam(required = false) String transactionId) {
        Payment payment = paymentService.approvePayment(id, adminNote, transactionId);
        return ResponseEntity.ok(payment);
    }

    @PutMapping("/{id}/reject")
    public ResponseEntity<Payment> rejectPayment(
            @PathVariable Long id,
            @RequestParam String adminNote) {
        Payment payment = paymentService.rejectPayment(id, adminNote);
        return ResponseEntity.ok(payment);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> deletePayment(@PathVariable Long id) {
        paymentService.deletePayment(id);
        return ResponseEntity.ok("Payment deleted successfully");
    }

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getPaymentStats() {
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalPayments", paymentService.getTotalPayments());
        stats.put("pendingPayments", paymentService.getPendingPaymentsCount());
        stats.put("totalRevenue", paymentService.getTotalSuccessAmount());
        return ResponseEntity.ok(stats);
    }
}