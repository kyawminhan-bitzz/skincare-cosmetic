package com.hmi.skincare_cosmetic.service;

import java.time.LocalDateTime;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import com.hmi.skincare_cosmetic.entity.User;
import com.hmi.skincare_cosmetic.repository.UserRepository;

@Service
public class VerificationService {
    
    @Autowired
    private JavaMailSender mailSender;
    
    @Autowired
    private UserRepository userRepository;
    
    @Value("${app.frontend.url:http://localhost:5173}")
    private String frontendUrl;
    
    public void sendVerificationEmail(User user) {
        // 1. ထူးခြားတဲ့ token ဖန်တီးပါ
        String token = UUID.randomUUID().toString();
        
        // 2. Token ကို database မှာ သိမ်းပါ
        user.setVerificationToken(token);
        user.setTokenExpiryDate(LocalDateTime.now().plusHours(24)); // 24 နာရီအလုပ်လုပ်မယ်
        user.setEmailVerified(false);
        userRepository.save(user);
        
        // 3. Verification link ဖန်တီးပါ
        String verificationLink = frontendUrl + "/verify?token=" + token;
        
        // 4. Email ပို့ပါ
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(user.getEmail());
        message.setSubject("LUMIÈRE - Please Verify Your Email Address");
        message.setText(
            "Dear " + user.getName() + ",\n\n" +
            "Thank you for registering with LUMIÈRE Skincare & Cosmetic.\n\n" +
            "Please click the link below to verify your email address and activate your account:\n\n" +
            verificationLink + "\n\n" +
            "This link will expire in 24 hours.\n\n" +
            "If you did not create an account, please ignore this email.\n\n" +
            "Best regards,\n" +
            "LUMIÈRE Team"
        );
        
        mailSender.send(message);
        System.out.println("✅ Verification email sent to: " + user.getEmail());
    }
    
    // Token အတည်ပြုခြင်း
    public boolean verifyAccount(String token) {
        User user = userRepository.findByVerificationToken(token);
        
        if (user == null) {
            System.out.println("❌ Token not found: " + token);
            return false;
        }
        
        // Token သက်တမ်းကုန်သွားလား စစ်ပါ
        if (user.getTokenExpiryDate() != null && 
            user.getTokenExpiryDate().isBefore(LocalDateTime.now())) {
            System.out.println("❌ Token expired for user: " + user.getEmail());
            return false;
        }
        
        // Account ကို active ဖြစ်အောင်ပြုလုပ်ပါ
        user.setEmailVerified(true);
        user.setVerificationToken(null);
        user.setTokenExpiryDate(null);
        user.setStatus("Active");
        userRepository.save(user);
        
        System.out.println("✅ Account verified for: " + user.getEmail());
        return true;
    }
    
    // User ကို token နဲ့ရှာခြင်း
    public User findByToken(String token) {
        return userRepository.findByVerificationToken(token);
    }
}