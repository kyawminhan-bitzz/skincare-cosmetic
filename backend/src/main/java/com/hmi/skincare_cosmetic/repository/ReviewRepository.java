package com.hmi.skincare_cosmetic.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.hmi.skincare_cosmetic.entity.Review;

public interface ReviewRepository extends JpaRepository<Review, Long> {
    
    List<Review> findByProductId(Long productId);
    
    List<Review> findByUserId(Long userId);
    
    List<Review> findByRating(Integer rating);
    
    @Query("SELECT AVG(r.rating) FROM Review r WHERE r.product.id = :productId")
    Double getAverageRatingByProductId(@Param("productId") Long productId);
    
    @Query("SELECT COUNT(r) FROM Review r WHERE r.product.id = :productId")
    Long getReviewCountByProductId(@Param("productId") Long productId);
    
    boolean existsByProductIdAndUserId(Long productId, Long userId);
    
    @Query("SELECT r FROM Review r LEFT JOIN FETCH r.product LEFT JOIN FETCH r.user")
    List<Review> findAllWithDetails();
    
    @Query("SELECT r FROM Review r LEFT JOIN FETCH r.product LEFT JOIN FETCH r.user WHERE r.id = :id")
    Optional<Review> findByIdWithDetails(@Param("id") Long id);
    
    // ✅ NEW - Bulk query for both average rating and count in one query
    @Query("SELECT r.product.id, AVG(r.rating), COUNT(r.id) FROM Review r " +
           "WHERE r.product.id IN :productIds GROUP BY r.product.id")
    List<Object[]> findRatingSummaryByProductIds(@Param("productIds") List<Long> productIds);
    
    // ⚠️ DEPRECATED - Use findRatingSummaryByProductIds instead
    @Deprecated
    @Query("SELECT r.product.id, AVG(r.rating) FROM Review r WHERE r.product.id IN :productIds GROUP BY r.product.id")
    List<Object[]> findAverageRatingsByProductIds(@Param("productIds") List<Long> productIds);
    
    // ⚠️ DEPRECATED - Use findRatingSummaryByProductIds instead
    @Deprecated
    @Query("SELECT r.product.id, COUNT(r.id) FROM Review r WHERE r.product.id IN :productIds GROUP BY r.product.id")
    List<Object[]> findReviewCountsByProductIds(@Param("productIds") List<Long> productIds);
}