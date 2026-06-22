package com.hmi.skincare_cosmetic.dto;

import java.util.List;

public class ProductResponseDTO {
    private Long id;
    private String name;
    private Float price;
    private String description;
    private Long stock;
    private String imageUrl;
    private BrandDTO brand;
    private List<CategoryDTO> categories;
    private List<SkinTypeDTO> skinTypes;
    private Double averageRating;
    private Long reviewCount;
    
    public Double getAverageRating() {
		return averageRating;
	}

	public void setAverageRating(Double averageRating) {
		this.averageRating = averageRating;
	}

	public Long getReviewCount() {
		return reviewCount;
	}

	public void setReviewCount(Long reviewCount) {
		this.reviewCount = reviewCount;
	}

    public ProductResponseDTO() {}
    
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    
    public Float getPrice() { return price; }
    public void setPrice(Float price) { this.price = price; }
    
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    
    public Long getStock() { return stock; }
    public void setStock(Long stock) { this.stock = stock; }
    
    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }
    
    public BrandDTO getBrand() { return brand; }
    public void setBrand(BrandDTO brand) { this.brand = brand; }
    
    public List<CategoryDTO> getCategories() { return categories; }
    public void setCategories(List<CategoryDTO> categories) { this.categories = categories; }
    
    public List<SkinTypeDTO> getSkinTypes() { return skinTypes; }
    public void setSkinTypes(List<SkinTypeDTO> skinTypes) { this.skinTypes = skinTypes; }
}