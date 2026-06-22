package com.hmi.skincare_cosmetic.dto;

import java.util.List;

public class ProductCreateRequest {
    
    private String name;
    private Float price;      
    private String description;
    private Long stock;     
    private Long brandId;
    private List<Long> categoryIds;
    private List<Long> skinTypeIds;
    
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    
    public Float getPrice() { return price; }
    public void setPrice(Float price) { this.price = price; }
    
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    
    public Long getStock() { return stock; }
    public void setStock(Long stock) { this.stock = stock; }
    
    public Long getBrandId() { return brandId; }
    public void setBrandId(Long brandId) { this.brandId = brandId; }
    
    public List<Long> getCategoryIds() { return categoryIds; }
    public void setCategoryIds(List<Long> categoryIds) { this.categoryIds = categoryIds; }
    
    public List<Long> getSkinTypeIds() { return skinTypeIds; }
    public void setSkinTypeIds(List<Long> skinTypeIds) { this.skinTypeIds = skinTypeIds; }
    
    @Override
    public String toString() {
        return "ProductCreateRequest{name='" + name + "', price=" + price + ", brandId=" + brandId + "}";
    }
}