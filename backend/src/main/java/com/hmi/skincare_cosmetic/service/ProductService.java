package com.hmi.skincare_cosmetic.service;

import java.util.List;
import java.util.Optional;

import com.hmi.skincare_cosmetic.entity.Product;

public interface ProductService {
    
    Product createProduct(Product product, Long brandId, List<Long> categoryIds, List<Long> skinTypeIds);
    
    Optional<Product> findProductById(Long id);
    List<Product> findAllProducts();
    
    Product updateProduct(Long id, Product product, Long brandId, List<Long> categoryIds, List<Long> skinTypeIds);
    
    Product updateProduct(Product product, Long id);
    
    void deleteProduct(Long id);
    
    List<Product> findProductsByCategory(Long categoryId);
    List<Product> findProductsBySkinType(Long skinTypeId);
    List<Product> findProductsByBrand(Long brandId);
    List<Product> findProductsByPriceRange(Float minPrice, Float maxPrice);
    

}