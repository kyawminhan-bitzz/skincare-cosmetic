package com.hmi.skincare_cosmetic.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.hmi.skincare_cosmetic.entity.Product;

public interface ProductRepository extends JpaRepository<Product, Long> {
    
    List<Product> findByBrand_Id(Long brandId);
    List<Product> findByPriceBetween(Float minPrice, Float maxPrice);
    List<Product> findByNameContainingIgnoreCase(String name);
    List<Product> findByStockGreaterThan(Long stock);
    List<Product> findByBrand_Name(String brandName);

    @Query("SELECT DISTINCT p FROM Product p " +
           "LEFT JOIN FETCH p.brand " +
           "LEFT JOIN FETCH p.productCategories pc " +
           "LEFT JOIN FETCH pc.category " +
           "WHERE pc.category.id = :categoryId")
    List<Product> findByCategoryId(@Param("categoryId") Long categoryId);
    
    @Query("SELECT DISTINCT p FROM Product p " +
           "LEFT JOIN FETCH p.brand " +
           "LEFT JOIN FETCH p.productSkinTypes pst " +
           "LEFT JOIN FETCH pst.skinType " +
           "WHERE pst.skinType.id = :skinTypeId")
    List<Product> findProductsBySkinType(@Param("skinTypeId") Long skinTypeId);
    
    // ✅ FOR PRODUCT LIST (NO SKINTYPES - prevents Cartesian product)
    @Query("SELECT DISTINCT p FROM Product p " +
           "LEFT JOIN FETCH p.brand " +
           "LEFT JOIN FETCH p.productCategories pc " +
           "LEFT JOIN FETCH pc.category")
    List<Product> findAllWithBrandAndCategories();
    
    // ✅ FOR PRODUCT DETAIL (WITH SKINTYPES)
    @Query("SELECT DISTINCT p FROM Product p " +
           "LEFT JOIN FETCH p.brand " +
           "LEFT JOIN FETCH p.productCategories pc " +
           "LEFT JOIN FETCH pc.category " +
           "LEFT JOIN FETCH p.productSkinTypes pst " +
           "LEFT JOIN FETCH pst.skinType " +
           "WHERE p.id = :id")
    Optional<Product> findByIdWithAllDetails(@Param("id") Long id);
    
    @Query("SELECT DISTINCT p FROM Product p " +
           "LEFT JOIN FETCH p.brand " +
           "LEFT JOIN FETCH p.productCategories pc " +
           "LEFT JOIN FETCH pc.category " +
           "WHERE p.id = :id")
    Optional<Product> findByIdWithCategories(@Param("id") Long id);
    
    @Query("SELECT DISTINCT p FROM Product p " +
           "LEFT JOIN FETCH p.brand b " +
           "LEFT JOIN FETCH p.productCategories pc " +
           "LEFT JOIN FETCH pc.category " +
           "WHERE p.brand.id = :brandId")
    List<Product> findByBrandIdWithDetails(@Param("brandId") Long brandId);
    
    @Query("SELECT DISTINCT p FROM Product p " +
           "LEFT JOIN FETCH p.brand b " +
           "LEFT JOIN FETCH p.productCategories pc " +
           "LEFT JOIN FETCH pc.category " +
           "WHERE p.price BETWEEN :minPrice AND :maxPrice")
    List<Product> findByPriceRangeWithDetails(@Param("minPrice") Float minPrice, 
                                               @Param("maxPrice") Float maxPrice);
}