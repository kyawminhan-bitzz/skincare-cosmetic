package com.hmi.skincare_cosmetic.controller;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import com.hmi.skincare_cosmetic.entity.User;
import com.hmi.skincare_cosmetic.service.UserService;

@RestController
@RequestMapping("/users")
@CrossOrigin(origins = "*")
public class UserController {
    
    private final UserService userService;
    private final PasswordEncoder passwordEncoder;

    public UserController(UserService userService, PasswordEncoder passwordEncoder) {
        super();
        this.userService = userService;
        this.passwordEncoder = passwordEncoder;
    }
    
    // ==================== ADMIN ENDPOINTS ====================
    
    @PostMapping("/create")
    public ResponseEntity<User> createUser(@RequestBody User user) {
        User newUser = userService.createUser(user);
        return ResponseEntity.ok(newUser);
    }
    
    @GetMapping("/all")
    public ResponseEntity<List<User>> getAllUsers() {
        List<User> users = userService.findAllUsers();
        return ResponseEntity.ok(users);
    }
    
    @PutMapping("/update/{id}")
    public ResponseEntity<User> updateUser(@RequestBody User user, @PathVariable Long id) {
        User updateUser = userService.updateUser(user, id);
        return ResponseEntity.ok(updateUser);
    }
    
    @DeleteMapping("/delete/{id}")
    public ResponseEntity<String> deleteUser(@PathVariable Long id) {
        userService.deleteUser(id);
        return ResponseEntity.ok("Delete Successful.");
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<User> getUserById(@PathVariable Long id) {
        User user = userService.findUserById(id)
            .orElseThrow(() -> new RuntimeException("User not found with id: " + id));
        return ResponseEntity.ok(user);
    }
    
    // ==================== USER PROFILE ENDPOINTS ====================
    
    @GetMapping("/profile")
    public ResponseEntity<User> getCurrentUser(Authentication authentication) {
        String email = authentication.getName();
        User user = userService.findUserByEmail(email)
            .orElseThrow(() -> new RuntimeException("User not found"));
        return ResponseEntity.ok(user);
    }
    
    // Update user profile with all fields
    @PutMapping("/profile")
    public ResponseEntity<User> updateProfile(@RequestBody User userData, Authentication authentication) {
        String email = authentication.getName();
        User currentUser = userService.findUserByEmail(email)
            .orElseThrow(() -> new RuntimeException("User not found"));
        
        // Update all fields
        if (userData.getName() != null) {
            currentUser.setName(userData.getName());
        }
        if (userData.getEmail() != null) {
            currentUser.setEmail(userData.getEmail());
        }
        // phone and address
        if (userData.getPhone() != null) {
            currentUser.setPhone(userData.getPhone());
        }
        if (userData.getAddress() != null) {
            currentUser.setAddress(userData.getAddress());
        }
        
        User updatedUser = userService.updateUser(currentUser, currentUser.getId());
        return ResponseEntity.ok(updatedUser);
    }
    
    @PutMapping("/change-password")
    public ResponseEntity<Map<String, String>> changePassword(
            @RequestBody Map<String, String> passwordData,
            Authentication authentication) {
        
        String email = authentication.getName();
        User user = userService.findUserByEmail(email)
            .orElseThrow(() -> new RuntimeException("User not found"));
        
        String oldPassword = passwordData.get("oldPassword");
        String newPassword = passwordData.get("newPassword");
        
        if (!passwordEncoder.matches(oldPassword, user.getPassword())) {
            throw new RuntimeException("Current password is incorrect");
        }
        
        user.setPassword(passwordEncoder.encode(newPassword));
        userService.updateUser(user, user.getId());
        
        Map<String, String> response = new HashMap<>();
        response.put("message", "Password changed successfully");
        return ResponseEntity.ok(response);
    }
}