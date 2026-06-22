package com.hmi.skincare_cosmetic.service;

import java.util.HashMap;
import java.util.Map;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;
import com.hmi.skincare_cosmetic.entity.NewsletterSubscriber;
import com.hmi.skincare_cosmetic.repository.NewsletterRepository;

@Service
public class NewsletterService {
    
    private final NewsletterRepository newsletterRepository;
    private final JavaMailSender mailSender;
    
    public NewsletterService(NewsletterRepository newsletterRepository, JavaMailSender mailSender) {
        this.newsletterRepository = newsletterRepository;
        this.mailSender = mailSender;
    }
    
    public Map<String, String> subscribe(String email) {
        Map<String, String> response = new HashMap<>();
        
        if (newsletterRepository.existsByEmail(email)) {
            response.put("message", "Email already subscribed!");
            response.put("status", "EXISTS");
            return response;
        }
        
        NewsletterSubscriber subscriber = new NewsletterSubscriber(email);
        newsletterRepository.save(subscriber);
        
        sendWelcomeEmail(email);
        
        response.put("message", "Successfully subscribed!");
        response.put("status", "SUCCESS");
        return response;
    }
    
    private void sendWelcomeEmail(String email) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(email);
            message.setSubject("Welcome to LUMIÈRE! ✨");
            message.setText(
                "Dear valued customer,\n\n" +
                "Thank you for subscribing to LUMIÈRE newsletter!\n\n" +
                "You'll now receive exclusive offers, new arrivals, and skincare tips.\n\n" +
                "Stay glowing,\n" +
                "LUMIÈRE Team"
            );
            message.setFrom("kyawminhan2611@gmail.com");
            mailSender.send(message);
            System.out.println("✅ Welcome email sent to: " + email);
        } catch (Exception e) {
            System.out.println("❌ Failed to send email: " + e.getMessage());
        }
    }
}