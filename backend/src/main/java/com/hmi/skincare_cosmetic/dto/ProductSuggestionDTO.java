package com.hmi.skincare_cosmetic.dto;

import com.hmi.skincare_cosmetic.entity.Product;

public class ProductSuggestionDTO {
    private Product product;
    private Integer recommendationLevel;
    private String reason;
    
    public Product getProduct() { return product; }
    public void setProduct(Product product) { this.product = product; }
    public Integer getRecommendationLevel() { return recommendationLevel; }
    public void setRecommendationLevel(Integer recommendationLevel) { this.recommendationLevel = recommendationLevel; }
    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }
}