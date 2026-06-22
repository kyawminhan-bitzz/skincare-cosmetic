package com.hmi.skincare_cosmetic.controller;

import com.hmi.skincare_cosmetic.entity.User;
import com.hmi.skincare_cosmetic.entity.Wishlist;
import com.hmi.skincare_cosmetic.service.UserService;
import com.hmi.skincare_cosmetic.service.WishlistService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/wishlist")
@CrossOrigin(origins = "*")
public class WishlistController {
    
    private final WishlistService wishlistService;
    private final UserService userService;
    
    public WishlistController(WishlistService wishlistService, UserService userService) {
        this.wishlistService = wishlistService;
        this.userService = userService;
    }
    
    @PostMapping("/add")
    public ResponseEntity<?> addToWishlist(@RequestParam Long productId, Authentication auth) {
        String email = auth.getName();
        User user = userService.findUserByEmail(email)
            .orElseThrow(() -> new RuntimeException("User not found"));
        
        Wishlist wishlist = wishlistService.addToWishlist(user.getId(), productId);
        return ResponseEntity.ok(wishlist);
    }
    
    @DeleteMapping("/remove")
    public ResponseEntity<?> removeFromWishlist(@RequestParam Long productId, Authentication auth) {
        String email = auth.getName();
        User user = userService.findUserByEmail(email)
            .orElseThrow(() -> new RuntimeException("User not found"));
        
        wishlistService.removeFromWishlist(user.getId(), productId);
        
        Map<String, String> response = new HashMap<>();
        response.put("message", "Removed from wishlist");
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/list")
    public ResponseEntity<List<Wishlist>> getWishlist(Authentication auth) {
        String email = auth.getName();
        User user = userService.findUserByEmail(email)
            .orElseThrow(() -> new RuntimeException("User not found"));
        
        return ResponseEntity.ok(wishlistService.getUserWishlist(user.getId()));
    }
    
    @GetMapping("/check")
    public ResponseEntity<Map<String, Boolean>> checkInWishlist(
            @RequestParam Long productId, Authentication auth) {
        String email = auth.getName();
        User user = userService.findUserByEmail(email)
            .orElseThrow(() -> new RuntimeException("User not found"));
        
        boolean inWishlist = wishlistService.isInWishlist(user.getId(), productId);
        
        Map<String, Boolean> response = new HashMap<>();
        response.put("inWishlist", inWishlist);
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/count")
    public ResponseEntity<Map<String, Long>> getWishlistCount(Authentication auth) {
        String email = auth.getName();
        User user = userService.findUserByEmail(email)
            .orElseThrow(() -> new RuntimeException("User not found"));
        
        long count = wishlistService.getWishlistCount(user.getId());
        
        Map<String, Long> response = new HashMap<>();
        response.put("count", count);
        return ResponseEntity.ok(response);
    }
}