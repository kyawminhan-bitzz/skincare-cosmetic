package com.hmi.skincare_cosmetic.service;

import java.util.List;
import java.util.Optional;

import com.hmi.skincare_cosmetic.entity.SkinType;

public interface SkinTypeService {
    
    SkinType createSkinType(SkinType skinType);
    
    Optional<SkinType> findSkinTypeById(Long id);
    
    List<SkinType> findAllSkinType();
    
    void deleteSkinType(Long id);
    
    SkinType updateSkinType(SkinType skinType, Long id);
    
    Optional<SkinType> findSkinTypeByName(String name);
    
    boolean existsByName(String name);
    
    Optional<SkinType> findSkinTypeBySlug(String slug);
    
    boolean existsBySlug(String slug);
}