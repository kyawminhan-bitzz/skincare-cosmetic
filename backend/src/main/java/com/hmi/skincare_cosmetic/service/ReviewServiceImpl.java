package com.hmi.skincare_cosmetic.service;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.hmi.skincare_cosmetic.entity.Product;
import com.hmi.skincare_cosmetic.entity.Review;
import com.hmi.skincare_cosmetic.entity.User;
import com.hmi.skincare_cosmetic.repository.ProductRepository;
import com.hmi.skincare_cosmetic.repository.ReviewRepository;
import com.hmi.skincare_cosmetic.repository.UserRepository;

@Service
@Transactional
public class ReviewServiceImpl implements ReviewService {

    private final ReviewRepository reviewRepository;
    private final UserRepository userRepository;
    private final ProductRepository productRepository;

    public ReviewServiceImpl(ReviewRepository reviewRepository,
                             UserRepository userRepository,
                             ProductRepository productRepository) {
        this.reviewRepository = reviewRepository;
        this.userRepository = userRepository;
        this.productRepository = productRepository;
    }

    @Override
    public Review createReview(Review review, Long userId, Long productId) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new RuntimeException("User not found with id: " + userId));
        Product product = productRepository.findById(productId)
            .orElseThrow(() -> new RuntimeException("Product not found with id: " + productId));
        
        review.setUser(user);
        review.setProduct(product);
        
        return reviewRepository.save(review);
    }

    @Override
    public List<Review> getReviewsByProductId(Long productId) {
        return reviewRepository.findByProductId(productId);
    }

    @Override
    public List<Review> getReviewsByUserId(Long userId) {
        return reviewRepository.findByUserId(userId);
    }

    @Override
    public Optional<Review> getReviewById(Long id) {
        return reviewRepository.findById(id);
    }

    @Override
    public Review updateReview(Long id, Integer rating, String comment) {
        Review review = reviewRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Review not found with id: " + id));
        
        if (rating != null) {
            review.setRating(rating);
        }
        if (comment != null && !comment.isEmpty()) {
            review.setComment(comment);
        }
        
        return reviewRepository.save(review);
    }

    @Override
    public void deleteReview(Long id) {
        reviewRepository.deleteById(id);
    }

    @Override
    public Map<String, Object> getProductReviewStats(Long productId) {
        Double avgRating = reviewRepository.getAverageRatingByProductId(productId);
        Long reviewCount = reviewRepository.getReviewCountByProductId(productId);
        
        return Map.of(
            "averageRating", avgRating != null ? avgRating : 0.0,
            "reviewCount", reviewCount != null ? reviewCount : 0L,
            "productId", productId
        );
    }

    @Override
    public boolean hasUserReviewed(Long productId, Long userId) {
        return reviewRepository.existsByProductIdAndUserId(productId, userId);
    }

    @Override
    public List<Review> findAllReviews() {
        return reviewRepository.findAll();
    }

    @Override
    public Optional<Review> findReviewById(Long id) {
        return reviewRepository.findById(id);
    }

    @Override
    public Double getAverageRatingByProductId(Long productId) {
        return reviewRepository.getAverageRatingByProductId(productId);
    }

    @Override
    public Long getReviewCountByProductId(Long productId) {
        return reviewRepository.getReviewCountByProductId(productId);
    }

    // 🔥 ADD THESE METHODS - Batch fetching for N+1 problem

    @Override
    public Map<Long, Double> getAverageRatingsByProductIds(List<Long> productIds) {
        if (productIds == null || productIds.isEmpty()) {
            return Map.of();
        }
        
        List<Object[]> results = reviewRepository.findAverageRatingsByProductIds(productIds);
        
        return results.stream()
            .collect(Collectors.toMap(
                row -> (Long) row[0],      // productId
                row -> (Double) row[1]     // averageRating
            ));
    }

    @Override
    public Map<Long, Long> getReviewCountsByProductIds(List<Long> productIds) {
        if (productIds == null || productIds.isEmpty()) {
            return Map.of();
        }
        
        List<Object[]> results = reviewRepository.findReviewCountsByProductIds(productIds);
        
        return results.stream()
            .collect(Collectors.toMap(
                row -> (Long) row[0],      // productId
                row -> (Long) row[1]       // reviewCount
            ));
    }
}