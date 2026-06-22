package com.hmi.skincare_cosmetic.controller;

import java.util.ArrayList;
import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.hmi.skincare_cosmetic.dto.CategoryDTO;
import com.hmi.skincare_cosmetic.entity.Category;
import com.hmi.skincare_cosmetic.service.CategoryService;

@RestController
@RequestMapping("/categories")
@CrossOrigin(origins = "*")
public class CategoryController {
    
    private final CategoryService categoryService;

    public CategoryController(CategoryService categoryService) {
        super();
        this.categoryService = categoryService;
    }
    
    @PostMapping("/create")
    public ResponseEntity<Category> createCategory(@RequestBody Category category){
        Category newCategory = categoryService.createCategory(category);
        return ResponseEntity.ok(newCategory);
    }
    
    // ✅ FIXED: Return DTO with productCount
    @GetMapping("/all")
    public ResponseEntity<List<CategoryDTO>> getAllCategories(){
        List<Category> categories = categoryService.findAllCategory();
        List<CategoryDTO> dtos = new ArrayList<>();
        
        for (Category category : categories) {
            // Calculate product count from productCategories relationship
            int productCount = category.getProductCategories() != null ? 
                               category.getProductCategories().size() : 0;
            dtos.add(new CategoryDTO(category, productCount));
        }
        
        return ResponseEntity.ok(dtos);
    }
    
    @PutMapping("/update/{id}")
    public ResponseEntity<Category> updateCategory(@RequestBody Category category, @PathVariable Long id){
        Category updateCategory = categoryService.updateCategory(category, id);
        return ResponseEntity.ok(updateCategory);
    }
    
    @DeleteMapping("/delete/{id}")
    public ResponseEntity<String> deleteCategory(@PathVariable Long id){
        categoryService.deleteCategory(id);
        return ResponseEntity.ok("Delete Successful");
    }
    
    // ✅ Also fix get by id to return DTO
    @GetMapping("/{id}")
    public ResponseEntity<CategoryDTO> getCategoryById(@PathVariable Long id) {
        Category category = categoryService.findCategoryById(id)
            .orElseThrow(() -> new RuntimeException("Category not found with id: " + id));
        
        int productCount = category.getProductCategories() != null ? 
                           category.getProductCategories().size() : 0;
        return ResponseEntity.ok(new CategoryDTO(category, productCount));
    }
}