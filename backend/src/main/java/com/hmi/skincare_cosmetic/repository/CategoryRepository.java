package com.hmi.skincare_cosmetic.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.hmi.skincare_cosmetic.entity.Category;

public interface CategoryRepository extends JpaRepository<Category, Long> {
    
    Optional<Category> findByName(String name);
    boolean existsByName(String name);
    
    Optional<Category> findBySlug(String slug);
    boolean existsBySlug(String slug);
}