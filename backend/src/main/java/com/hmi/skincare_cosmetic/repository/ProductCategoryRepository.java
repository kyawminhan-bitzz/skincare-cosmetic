package com.hmi.skincare_cosmetic.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.hmi.skincare_cosmetic.entity.Product;
import com.hmi.skincare_cosmetic.entity.ProductCategory;

import jakarta.transaction.Transactional;

public interface ProductCategoryRepository extends JpaRepository<ProductCategory, Long> {
    
    List<ProductCategory> findByProductId(Long productId);
    
    List<ProductCategory> findByCategoryId(Long categoryId);
    
    boolean existsByProductIdAndCategoryId(Long productId, Long categoryId);
    
    // ❌ Current - N+1 problem
    // @Query("SELECT pc.product FROM ProductCategory pc WHERE pc.category.id = :categoryId")
    // List<Product> findProductsByCategoryId(@Param("categoryId") Long categoryId);
    
    // ✅ FIXED - Add FETCH JOIN
    @Query("SELECT DISTINCT pc.product FROM ProductCategory pc " +
           "LEFT JOIN FETCH pc.product.brand " +
           "LEFT JOIN FETCH pc.product.productCategories " +
           "WHERE pc.category.id = :categoryId")
    List<Product> findProductsByCategoryId(@Param("categoryId") Long categoryId);
    
    @Modifying
    @Transactional
    @Query("DELETE FROM ProductCategory pc WHERE pc.product.id = :productId")
    void deleteByProductId(@Param("productId") Long productId);
    
    void deleteByCategoryId(Long categoryId);
    
    int countByCategoryId(Long categoryId);
}