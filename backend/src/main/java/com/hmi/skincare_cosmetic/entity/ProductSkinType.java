package com.hmi.skincare_cosmetic.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "product_skintype")
public class ProductSkinType {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne
    @JoinColumn(name = "product_id")
    @JsonIgnore  // ✅ ADD THIS
    private Product product;
    
    @ManyToOne
    @JoinColumn(name = "skintype_id")
    private SkinType skinType;

    // Constructors
    public ProductSkinType() {}

    public ProductSkinType(Product product, SkinType skinType) {
        this.product = product;
        this.skinType = skinType;
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Product getProduct() { return product; }
    public void setProduct(Product product) { this.product = product; }

    public SkinType getSkinType() { return skinType; }
    public void setSkinType(SkinType skinType) { this.skinType = skinType; }
}