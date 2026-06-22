package com.hmi.skincare_cosmetic.service;

import java.util.List;
import java.util.Optional;

import com.hmi.skincare_cosmetic.entity.Category;

public interface CategoryService {
    
    Category createCategory(Category category);
    
    Optional<Category> findCategoryById(Long id);
    
    List<Category> findAllCategory();
    
    void deleteCategory(Long id);
    
    Category updateCategory(Category category, Long id);
    
    Optional<Category> findCategoryByName(String name);  
    
    boolean existsByName(String name);
    
    Optional<Category> findCategoryBySlug(String slug);
    
    boolean existsBySlug(String slug);
}