package com.hmi.skincare_cosmetic.controller;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import com.hmi.skincare_cosmetic.dto.ReviewResponseDTO;
import com.hmi.skincare_cosmetic.entity.Review;
import com.hmi.skincare_cosmetic.entity.User;
import com.hmi.skincare_cosmetic.service.ReviewService;
import com.hmi.skincare_cosmetic.service.UserService;

@RestController
@RequestMapping("/reviews")
@CrossOrigin(origins = "*")
public class ReviewController {

    private final ReviewService reviewService;
    private final UserService userService;

    public ReviewController(ReviewService reviewService, UserService userService) {
        this.reviewService = reviewService;
        this.userService = userService;
    }
    
    @GetMapping("/public")
    public ResponseEntity<List<ReviewResponseDTO>> getPublicReviews() {
        List<Review> reviews = reviewService.findAllReviews();
        List<ReviewResponseDTO> dtos = reviews.stream()
            .limit(10)
            .map(ReviewResponseDTO::new)
            .collect(Collectors.toList());
        return ResponseEntity.ok(dtos);
    }

    @PostMapping("/create")
    public ResponseEntity<Review> createReview(
            @RequestBody Map<String, Object> reviewData,
            Authentication authentication) {
        
        String email = authentication.getName();
        User user = userService.findUserByEmail(email)
            .orElseThrow(() -> new RuntimeException("User not found"));
        
        Long productId = Long.valueOf(reviewData.get("productId").toString());
        Integer rating = Integer.valueOf(reviewData.get("rating").toString());
        String comment = (String) reviewData.get("comment");
        
        Review review = new Review();
        review.setRating(rating);
        review.setComment(comment);
        
        Review newReview = reviewService.createReview(review, user.getId(), productId);
        return ResponseEntity.ok(newReview);
    }

    @GetMapping("/product/{productId}")
    public ResponseEntity<List<ReviewResponseDTO>> getReviewsByProduct(@PathVariable Long productId) {
        List<Review> reviews = reviewService.getReviewsByProductId(productId);
        List<ReviewResponseDTO> dtos = reviews.stream()
            .map(ReviewResponseDTO::new)
            .collect(Collectors.toList());
        return ResponseEntity.ok(dtos);
    }

    @GetMapping("/product/{productId}/stats")
    public ResponseEntity<Map<String, Object>> getReviewStats(@PathVariable Long productId) {
        return ResponseEntity.ok(reviewService.getProductReviewStats(productId));
    }

    @GetMapping("/user/has-reviewed")
    public ResponseEntity<Map<String, Boolean>> hasUserReviewed(
            @RequestParam Long productId,
            Authentication authentication) {
        
        String email = authentication.getName();
        User user = userService.findUserByEmail(email)
            .orElseThrow(() -> new RuntimeException("User not found"));
        
        boolean hasReviewed = reviewService.hasUserReviewed(productId, user.getId());
        
        Map<String, Boolean> response = new HashMap<>();
        response.put("hasReviewed", hasReviewed);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{reviewId}")
    public ResponseEntity<String> deleteReview(@PathVariable Long reviewId) {
        reviewService.deleteReview(reviewId);
        return ResponseEntity.ok("Review deleted successfully");
    }
}