package com.hmi.skincare_cosmetic.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.hmi.skincare_cosmetic.entity.Product;
import com.hmi.skincare_cosmetic.entity.ProductSkinType;

import jakarta.transaction.Transactional;

public interface ProductSkinTypeRepository extends JpaRepository<ProductSkinType, Long> {
    List<ProductSkinType> findByProductId(Long productId);
    
    List<ProductSkinType> findBySkinTypeId(Long skinTypeId);
    
    boolean existsByProductIdAndSkinTypeId(Long productId, Long skinTypeId);
    
    // ❌ ဟောင်း - ဖျက်ပါ သို့မဟုတ် comment လုပ်ထားပါ
    // @Query("SELECT pst.product FROM ProductSkinType pst WHERE pst.skinType.id = :skinTypeId")
    // List<Product> findProductsBySkinTypeId(@Param("skinTypeId") Long skinTypeId);
    
    // ✅ အသစ် - FETCH JOIN ထည့်ပါ
    @Query("SELECT DISTINCT pst.product FROM ProductSkinType pst " +
           "LEFT JOIN FETCH pst.product.brand " +
           "LEFT JOIN FETCH pst.product.productCategories pc " +
           "LEFT JOIN FETCH pc.category " +
           "WHERE pst.skinType.id = :skinTypeId")
    List<Product> findProductsBySkinTypeIdWithDetails(@Param("skinTypeId") Long skinTypeId);
    
    @Modifying
    @Transactional
    @Query("DELETE FROM ProductSkinType pst WHERE pst.product.id = :productId")
    void deleteByProductId(@Param("productId") Long productId);
    
    void deleteBySkinTypeId(Long skinTypeId);
}