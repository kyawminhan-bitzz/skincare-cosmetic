package com.hmi.skincare_cosmetic.service;

import java.util.List;
import java.util.Map;
import java.util.Optional;

import com.hmi.skincare_cosmetic.entity.Review;

public interface ReviewService {
    
    Review createReview(Review review, Long userId, Long productId);
    
    List<Review> getReviewsByProductId(Long productId);
    
    List<Review> getReviewsByUserId(Long userId);
    
    Optional<Review> getReviewById(Long id);
    
    Review updateReview(Long id, Integer rating, String comment);
    
    void deleteReview(Long id);
    
    Map<String, Object> getProductReviewStats(Long productId);
    
    boolean hasUserReviewed(Long productId, Long userId);
    
    List<Review> findAllReviews();
    
    Optional<Review> findReviewById(Long id);
    
    Double getAverageRatingByProductId(Long productId);
    
    Long getReviewCountByProductId(Long productId);
    
    // 🔥 ADD THESE METHODS FOR BATCH FETCHING (to fix N+1 problem)
    
    /**
     * Get average ratings for multiple products in one query
     * @param productIds List of product IDs
     * @return Map of productId -> averageRating
     */
    Map<Long, Double> getAverageRatingsByProductIds(List<Long> productIds);
    
    /**
     * Get review counts for multiple products in one query
     * @param productIds List of product IDs
     * @return Map of productId -> reviewCount
     */
    Map<Long, Long> getReviewCountsByProductIds(List<Long> productIds);
}