package com.hmi.skincare_cosmetic.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import com.hmi.skincare_cosmetic.entity.SkinType;

public interface SkinTypeRepository extends JpaRepository<SkinType, Long> {
    
    Optional<SkinType> findByName(String name);
    boolean existsByName(String name);
    
    Optional<SkinType> findBySlug(String slug);
    boolean existsBySlug(String slug);
    
        
        // ✅ ADD THIS
        @Query("SELECT DISTINCT st FROM SkinType st LEFT JOIN FETCH st.productSkinTypes")
        List<SkinType> findAllWithProductCount();
    
}