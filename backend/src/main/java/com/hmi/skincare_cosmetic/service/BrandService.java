package com.hmi.skincare_cosmetic.service;

import java.util.List;
import java.util.Optional;

import com.hmi.skincare_cosmetic.entity.Brand;

public interface BrandService {
    
    Brand createBrand(Brand brand);
    
    Optional<Brand> findBrandById(Long id);
    
    List<Brand> findAllBrand();
    
    void deleteBrand(Long id);
    
    Brand updateBrand(Brand brand, Long id);
    
    Optional<Brand> findBrandByName(String name);
    
    boolean existsByName(String name);
    
    Optional<Brand> findBrandBySlug(String slug);
    
    boolean existsBySlug(String slug);
}