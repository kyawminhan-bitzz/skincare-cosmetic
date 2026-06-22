package com.hmi.skincare_cosmetic.controller;

import java.util.Map;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.hmi.skincare_cosmetic.service.NewsletterService;

@RestController
@RequestMapping("/newsletter")
@CrossOrigin(origins = "*")
public class NewsletterController {
    
    private final NewsletterService newsletterService;
    
    public NewsletterController(NewsletterService newsletterService) {
        this.newsletterService = newsletterService;
    }
    
    @PostMapping("/subscribe")
    public ResponseEntity<Map<String, String>> subscribe(@RequestBody Map<String, String> request) {
        String email = request.get("email");
        if (email == null || email.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Email is required"));
        }
        return ResponseEntity.ok(newsletterService.subscribe(email));
    }
}