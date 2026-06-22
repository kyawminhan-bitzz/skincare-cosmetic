package com.hmi.skincare_cosmetic.controller;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import com.hmi.skincare_cosmetic.dto.AuthRequest;
import com.hmi.skincare_cosmetic.dto.AuthResponse;
import com.hmi.skincare_cosmetic.dto.RegisterRequest;
import com.hmi.skincare_cosmetic.entity.User;
import com.hmi.skincare_cosmetic.security.JwtUtil;
import com.hmi.skincare_cosmetic.service.UserService;
import com.hmi.skincare_cosmetic.service.VerificationService;

@RestController
@RequestMapping("/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    private final UserService userService;
    private final JwtUtil jwtUtil;
    private final PasswordEncoder passwordEncoder;
    private final VerificationService verificationService;

    public AuthController(UserService userService, 
                          JwtUtil jwtUtil, 
                          PasswordEncoder passwordEncoder,
                          VerificationService verificationService) {
        this.userService = userService;
        this.jwtUtil = jwtUtil;
        this.passwordEncoder = passwordEncoder;
        this.verificationService = verificationService;
    }

    // ==================== REGISTER ====================
    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody RegisterRequest request) {
        
        System.out.println("========================================");
        System.out.println("📝 REGISTER REQUEST");
        System.out.println("Email: " + request.getEmail());
        
        // Check if email already exists
        if (userService.existsByEmail(request.getEmail())) {
            System.out.println("❌ Email already exists: " + request.getEmail());
            return ResponseEntity.badRequest().body("Email already exists");
        }
        
        // Create new user (emailVerified = false)
        User newUser = new User();
        newUser.setName(request.getName());
        newUser.setEmail(request.getEmail());
        newUser.setPassword(passwordEncoder.encode(request.getPassword()));
        newUser.setRole("USER");
        newUser.setStatus("Pending");  // Pending until email verified
        newUser.setEmailVerified(false);  //Not verified yet
        newUser.setCreatedAt(LocalDateTime.now());
        
        // Save to database
        User savedUser = userService.createUser(newUser);
        System.out.println("✅ User saved with ID: " + savedUser.getId());
        
        // 🔥 Send verification email
        verificationService.sendVerificationEmail(savedUser);
        System.out.println("✅ Verification email sent");
        System.out.println("========================================");
        
        // Return message instead of token (user must verify first)
        Map<String, String> response = new HashMap<>();
        response.put("message", "Registration successful! Please check your email to verify your account.");
        return ResponseEntity.ok(response);
    }

    // ==================== VERIFY EMAIL ====================
    @GetMapping("/verify")
    public ResponseEntity<?> verifyEmail(@RequestParam String token) {
        System.out.println("========================================");
        System.out.println("🔐 VERIFY EMAIL REQUEST");
        System.out.println("Token: " + token);
        
        boolean isVerified = verificationService.verifyAccount(token);
        
        if (isVerified) {
            System.out.println("✅ Email verified successfully");
            System.out.println("========================================");
            Map<String, String> response = new HashMap<>();
            response.put("message", "Email verified successfully! You can now login.");
            return ResponseEntity.ok(response);
        } else {
            System.out.println("❌ Verification failed");
            System.out.println("========================================");
            return ResponseEntity.badRequest().body("Invalid or expired verification link.");
        }
    }

    // ==================== LOGIN ====================
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody AuthRequest request) {
        
        System.out.println("========================================");
        System.out.println("🔐 LOGIN REQUEST");
        System.out.println("Email: " + request.getEmail());
        
        // Find user by email
        User user = userService.findUserByEmail(request.getEmail()).orElse(null);
        
        if (user == null) {
            System.out.println("❌ User not found: " + request.getEmail());
            return ResponseEntity.status(401).body("User not found");
        }
        
        // 🔥 Check if email is verified
        if (!user.isEmailVerified()) {
            System.out.println("❌ Email not verified: " + request.getEmail());
            return ResponseEntity.status(401).body("Please verify your email first. Check your inbox!");
        }
        
        // Check password
        boolean passwordMatches = passwordEncoder.matches(request.getPassword(), user.getPassword());
        
        if (!passwordMatches) {
            System.out.println("❌ Invalid password for: " + request.getEmail());
            return ResponseEntity.status(401).body("Invalid password");
        }
        
        // Generate JWT token
        String token = jwtUtil.generateToken(user.getEmail(), user.getRole(), user.getId());
        System.out.println("✅ JWT Token generated");
        System.out.println("========================================");
        
        return ResponseEntity.ok(new AuthResponse(token, user.getEmail(), user.getName(), user.getRole(), user.getId()));
    }
    
    // ==================== RESEND VERIFICATION EMAIL ====================
    @PostMapping("/resend-verification")
    public ResponseEntity<?> resendVerificationEmail(@RequestParam String email) {
        
        User user = userService.findUserByEmail(email).orElse(null);
        
        if (user == null) {
            return ResponseEntity.badRequest().body("User not found");
        }
        
        if (user.isEmailVerified()) {
            return ResponseEntity.badRequest().body("Email already verified");
        }
        
        verificationService.sendVerificationEmail(user);
        
        Map<String, String> response = new HashMap<>();
        response.put("message", "Verification email sent again. Please check your inbox.");
        return ResponseEntity.ok(response);
    }
}