package com.hmi.skincare_cosmetic.entity;

import java.util.List;

import com.fasterxml.jackson.annotation.JsonIgnore;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import jakarta.persistence.Transient;

@Entity
@Table(name = "skin_type")
public class SkinType {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    private String name;
    
    @Column(unique = true)
    private String slug;
    
    private String status = "Active";  // Active, Inactive
    
    @Column(columnDefinition = "TEXT")
    private String description;
    
    @JsonIgnore
    @OneToMany(mappedBy = "skinType", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<ProductSkinType> productSkinTypes;

    public SkinType(Long id, String name, List<ProductSkinType> productSkinTypes) {
        super();
        this.id = id;
        this.name = name;
        this.productSkinTypes = productSkinTypes;
    }

    public SkinType(String name, List<ProductSkinType> productSkinTypes) {
        super();
        this.name = name;
        this.productSkinTypes = productSkinTypes;
    }

    public SkinType() {
        super();
    }

    // Getters and Setters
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
    
    // 🔥 NEW GETTERS AND SETTERS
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

    public List<ProductSkinType> getProductSkinTypes() {
        return productSkinTypes;
    }

    public void setProductSkinTypes(List<ProductSkinType> productSkinTypes) {
        this.productSkinTypes = productSkinTypes;
    }
    
    @Transient
    @JsonIgnore
    public int getProductCount() {
        return productSkinTypes != null ? productSkinTypes.size() : 0;
    }
}