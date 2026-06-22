package com.hmi.skincare_cosmetic.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.hmi.skincare_cosmetic.entity.Brand;

public interface BrandRepository extends JpaRepository<Brand, Long> {
    
    Optional<Brand> findByName(String name);
    boolean existsByName(String name);
    
    Optional<Brand> findBySlug(String slug);
    boolean existsBySlug(String slug);
}