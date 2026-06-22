package com.hmi.skincare_cosmetic.entity;

import java.util.HashSet;
import java.util.List;
import java.util.Set;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import jakarta.persistence.Transient;

@Entity
@Table
public class Product {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    private String name;
    private Float price;
    
    @Column(columnDefinition = "TEXT")
    private String description;
    
    private Long stock;
    private String imageUrl;
    
    @Transient  
    @JsonProperty
    private Double averageRating;
    
    @Transient
    @JsonProperty
    private Long reviewCount;
    
    @JsonIgnore
    @OneToMany(mappedBy = "product", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private Set<ProductCategory> productCategories = new HashSet<>();
    
    @JsonIgnore
    @OneToMany(mappedBy = "product", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private Set<ProductSkinType> productSkinTypes = new HashSet<>();
    
    @JsonIgnore
    @OneToMany(mappedBy = "product", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<OrderItem> orderItems;
    
    @JsonIgnore
    @OneToMany(mappedBy = "product", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<Review> reviews;
    
    @ManyToOne
    @JoinColumn(name = "brand_id")
    @JsonIgnoreProperties({"products", "productCount"}) // 🔥 ပတ်ချာလည်မဖြစ်အောင် ဖြတ်ချလိုက်တာ
    private Brand brand;

    // Constructors
    public Product() {}

    public Product(Long id, String name, Float price, String description, Long stock, String imageUrl,
                   Set<ProductCategory> productCategories, Set<ProductSkinType> productSkinTypes, 
                   List<OrderItem> orderItems, List<Review> reviews, Brand brand) {
        this.id = id;
        this.name = name;
        this.price = price;
        this.description = description;
        this.stock = stock;
        this.imageUrl = imageUrl;
        this.productCategories = productCategories;
        this.productSkinTypes = productSkinTypes;
        this.orderItems = orderItems;
        this.reviews = reviews;
        this.brand = brand;
    }

    // Getters and Setters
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

    public Double getAverageRating() { return averageRating; }
    public void setAverageRating(Double averageRating) { this.averageRating = averageRating; }

    public Long getReviewCount() { return reviewCount; }
    public void setReviewCount(Long reviewCount) { this.reviewCount = reviewCount; }

    public Set<ProductCategory> getProductCategories() { return productCategories; }
    public void setProductCategories(Set<ProductCategory> productCategories) { 
        this.productCategories = productCategories; 
    }

    public Set<ProductSkinType> getProductSkinTypes() { return productSkinTypes; }
    public void setProductSkinTypes(Set<ProductSkinType> productSkinTypes) { 
        this.productSkinTypes = productSkinTypes; 
    }

    public List<OrderItem> getOrderItems() { return orderItems; }
    public void setOrderItems(List<OrderItem> orderItems) { this.orderItems = orderItems; }

    public List<Review> getReviews() { return reviews; }
    public void setReviews(List<Review> reviews) { this.reviews = reviews; }

    public Brand getBrand() { return brand; }
    public void setBrand(Brand brand) { this.brand = brand; }
}