package com.hmi.skincare_cosmetic.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import org.thymeleaf.TemplateEngine;
import org.thymeleaf.context.Context;

import com.hmi.skincare_cosmetic.entity.Order;
import com.hmi.skincare_cosmetic.entity.Payment;

import jakarta.mail.internet.MimeMessage;

@Service
public class EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailService.class);
    
    private final JavaMailSender mailSender;
    private final TemplateEngine templateEngine;
    
    @Value("${spring.mail.username}")
    private String fromEmail;

    public EmailService(JavaMailSender mailSender, TemplateEngine templateEngine) {
        this.mailSender = mailSender;
        this.templateEngine = templateEngine;
    }

    public void sendPaymentSuccessEmail(String to, String name, Order order, Payment payment) {
        try {
            log.info("Preparing HTML email to: {}", to);
            
            // Create thymeleaf context
            Context context = new Context();
            context.setVariable("customerName", name);
            context.setVariable("orderId", order.getId());
            context.setVariable("orderDate", order.getCreatedAt().toLocalDate().toString());
            context.setVariable("paymentMethod", getPaymentMethodName(payment.getMethod()));
            context.setVariable("transactionId", payment.getTransactionId() != null ? payment.getTransactionId() : "N/A");
            context.setVariable("amount", String.format("%,.0f", payment.getAmount()) + " Ks");
            context.setVariable("trackingUrl", "http://localhost:5173/account/orders");
            
            // Process template
            String htmlContent = templateEngine.process("email/payment-success", context);
            
            // Create email
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setTo(to);
            helper.setFrom(fromEmail);
            helper.setSubject("✨ Payment Confirmed - Order #" + order.getId() + " | LUMIÈRE");
            helper.setText(htmlContent, true); // true = HTML email
            
            // Send
            mailSender.send(message);
            log.info("HTML email sent successfully to: {}", to);
            
        } catch (Exception e) {
            log.error("Failed to send email to {}: {}", to, e.getMessage());
            e.printStackTrace();
        }
    }
    
    private String getPaymentMethodName(String method) {
        switch (method) {
            case "bank_transfer": return "Bank Transfer (KBZ)";
            case "kbz_pay": return "KBZ Pay";
            case "wave_pay": return "Wave Pay";
            default: return method;
        }
    }
}