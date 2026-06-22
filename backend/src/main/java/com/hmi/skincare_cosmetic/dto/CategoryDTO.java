package com.hmi.skincare_cosmetic.dto;

import com.hmi.skincare_cosmetic.entity.Category;

public class CategoryDTO {
    
    private Long id;
    private String name;
    private String slug;
    private String status;
    private String description;
    private int productCount;
    
    public CategoryDTO() {}
    
    public CategoryDTO(Category category, int productCount) {
        this.id = category.getId();
        this.name = category.getName();
        this.slug = category.getSlug();
        this.status = category.getStatus();
        this.description = category.getDescription();
        this.productCount = productCount;
    }
    
    public Long getId() {
        return id;
    }
    
    public void setId(Long id) {
        this.id = id;
    }
    
    public String getName() {
        return name;
    }
    
    public void setName(String name) {
        this.name = name;
    }
    
    public String getSlug() {
        return slug;
    }
    
    public void setSlug(String slug) {
        this.slug = slug;
    }
    
    public String getStatus() {
        return status;
    }
    
    public void setStatus(String status) {
        this.status = status;
    }
    
    public String getDescription() {
        return description;
    }
    
    public void setDescription(String description) {
        this.description = description;
    }
    
    public int getProductCount() {
        return productCount;
    }
    
    public void setProductCount(int productCount) {
        this.productCount = productCount;
    }
}