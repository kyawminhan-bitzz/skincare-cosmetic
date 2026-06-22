package com.hmi.skincare_cosmetic.controller;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import com.hmi.skincare_cosmetic.dto.ProductSuggestionDTO;
import com.hmi.skincare_cosmetic.entity.Product;
import com.hmi.skincare_cosmetic.entity.SkinType;
import com.hmi.skincare_cosmetic.entity.User;
import com.hmi.skincare_cosmetic.repository.ProductSkinTypeRepository;
import com.hmi.skincare_cosmetic.service.ReviewService;
import com.hmi.skincare_cosmetic.service.UserService;

@RestController
@RequestMapping("/suggestions")
@CrossOrigin(origins = "*")
public class SkinTypeSuggestionController {

    private final UserService userService;
    private final ProductSkinTypeRepository productSkinTypeRepository;
    private final ReviewService reviewService;

    public SkinTypeSuggestionController(UserService userService, 
                                        ProductSkinTypeRepository productSkinTypeRepository,
                                        ReviewService reviewService) {
        this.userService = userService;
        this.productSkinTypeRepository = productSkinTypeRepository;
        this.reviewService = reviewService;
    }

    // Save user's skin type
    @PostMapping("/set-skin-type")
    public ResponseEntity<?> setUserSkinType(@RequestBody Map<String, Long> request,
                                             Authentication auth) {
        User user = userService.findUserByEmail(auth.getName())
            .orElseThrow(() -> new RuntimeException("User not found"));
        
        Long skinTypeId = request.get("skinTypeId");
        userService.updateUserSkinType(user.getId(), skinTypeId);
        
        Map<String, String> response = new HashMap<>();
        response.put("message", "Skin type saved successfully!");
        return ResponseEntity.ok(response);
    }

    // Get user's current skin type
    @GetMapping("/my-skin-type")
    public ResponseEntity<?> getMySkinType(Authentication auth) {
        User user = userService.findUserByEmail(auth.getName())
            .orElseThrow(() -> new RuntimeException("User not found"));
        
        SkinType skinType = user.getSkinType();
        
        if (skinType == null) {
            return ResponseEntity.ok(Map.of("hasSkinType", false));
        }
        
        return ResponseEntity.ok(Map.of(
            "hasSkinType", true,
            "skinTypeId", skinType.getId(),
            "skinTypeName", skinType.getName()
        ));
    }

    // ✅ FIXED: Get product suggestions based on user's skin type (with N+1 fix)
    @GetMapping("/for-me")
    public ResponseEntity<List<ProductSuggestionDTO>> getSuggestionsForMe(Authentication auth) {
        User user = userService.findUserByEmail(auth.getName())
            .orElseThrow(() -> new RuntimeException("User not found"));
        
        SkinType userSkinType = user.getSkinType();
        
        if (userSkinType == null) {
            return ResponseEntity.ok(List.of());
        }
        
        // ✅ Use the fixed method with FETCH JOIN
        List<Product> products = productSkinTypeRepository.findProductsBySkinTypeIdWithDetails(userSkinType.getId());
        
        // ✅ Bulk fetch ratings
        if (!products.isEmpty()) {
            List<Long> productIds = products.stream()
                .map(Product::getId)
                .collect(Collectors.toList());
            
            Map<Long, Double> avgRatings = reviewService.getAverageRatingsByProductIds(productIds);
            Map<Long, Long> reviewCounts = reviewService.getReviewCountsByProductIds(productIds);
            
            for (Product product : products) {
                product.setAverageRating(avgRatings.getOrDefault(product.getId(), 0.0));
                product.setReviewCount(reviewCounts.getOrDefault(product.getId(), 0L));
            }
        }
        
        List<ProductSuggestionDTO> suggestions = products.stream()
            .limit(8)
            .map(product -> {
                ProductSuggestionDTO dto = new ProductSuggestionDTO();
                dto.setProduct(product);
                dto.setRecommendationLevel(getRecommendationLevel(product));
                dto.setReason(getRecommendationReason(product, userSkinType));
                return dto;
            })
            .collect(Collectors.toList());
        
        return ResponseEntity.ok(suggestions);
    }
    
    private Integer getRecommendationLevel(Product product) {
        Double rating = product.getAverageRating();
        if (rating != null && rating >= 4.5) return 3;
        if (rating != null && rating >= 4.0) return 2;
        return 1;
    }
    
    private String getRecommendationReason(Product product, SkinType skinType) {
        if (product.getAverageRating() != null && product.getAverageRating() >= 4.5) {
            return "⭐ Best choice for " + skinType.getName() + " skin! Highly rated by users.";
        }
        return "Perfect for " + skinType.getName() + " skin. Gentle and effective formula.";
    }
}