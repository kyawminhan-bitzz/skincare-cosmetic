package com.hmi.skincare_cosmetic.service;

import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;

import com.hmi.skincare_cosmetic.entity.Category;
import com.hmi.skincare_cosmetic.repository.CategoryRepository;

@Service
public class CategoryServiceImpl implements CategoryService {

    private final CategoryRepository categoryRepository;

    public CategoryServiceImpl(CategoryRepository categoryRepository) {
        super();
        this.categoryRepository = categoryRepository;
    }
    
    @Override
    public Category createCategory(Category category) {
        // Auto-generate slug if not provided
        if (category.getSlug() == null || category.getSlug().isEmpty()) {
            category.setSlug(generateSlug(category.getName()));
        }
        return categoryRepository.save(category);
    }

    @Override
    public Optional<Category> findCategoryById(Long id) {
        return categoryRepository.findById(id);
    }

    @Override
    public List<Category> findAllCategory() {
        return categoryRepository.findAll();
    }

    @Override
    public void deleteCategory(Long id) {
        categoryRepository.deleteById(id);
    }

    @Override
    public Category updateCategory(Category category, Long id) {
        Category oldCategory = categoryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Category not found with id: " + id));
        
        oldCategory.setName(category.getName());
        
        // Update slug if provided, otherwise generate from name
        if (category.getSlug() != null && !category.getSlug().isEmpty()) {
            oldCategory.setSlug(category.getSlug());
        } else {
            oldCategory.setSlug(generateSlug(category.getName()));
        }
        
        // Update status and description if provided
        if (category.getStatus() != null) {
            oldCategory.setStatus(category.getStatus());
        }
        if (category.getDescription() != null) {
            oldCategory.setDescription(category.getDescription());
        }
        
        return categoryRepository.save(oldCategory);
    }

    @Override
    public Optional<Category> findCategoryByName(String name) {
        return categoryRepository.findByName(name);
    }

    @Override
    public boolean existsByName(String name) {
        return categoryRepository.existsByName(name);
    }
    
    @Override
    public Optional<Category> findCategoryBySlug(String slug) {
        return categoryRepository.findBySlug(slug);
    }
    
    @Override
    public boolean existsBySlug(String slug) {
        return categoryRepository.existsBySlug(slug);
    }
    
    // Helper method to generate slug from name
    private String generateSlug(String name) {
        if (name == null) return "";
        return name.toLowerCase()
                .replaceAll("\\s+", "-")      // space -> hyphen
                .replaceAll("[^a-z0-9-]", "") // remove special characters
                .replaceAll("-+", "-");       // multiple hyphens -> single hyphen
    }
}