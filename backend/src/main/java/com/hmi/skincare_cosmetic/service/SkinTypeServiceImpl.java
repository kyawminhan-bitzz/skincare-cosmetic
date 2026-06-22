package com.hmi.skincare_cosmetic.service;

import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;  // 🔥 ADD THIS

import com.hmi.skincare_cosmetic.entity.SkinType;
import com.hmi.skincare_cosmetic.repository.SkinTypeRepository;

@Service
public class SkinTypeServiceImpl implements SkinTypeService {

    private final SkinTypeRepository skinTypeRepository;

    public SkinTypeServiceImpl(SkinTypeRepository skinTypeRepository) {
        super();
        this.skinTypeRepository = skinTypeRepository;
    }

    @Override
    public SkinType createSkinType(SkinType skinType) {
        if (skinType.getSlug() == null || skinType.getSlug().isEmpty()) {
            skinType.setSlug(generateSlug(skinType.getName()));
        }
        return skinTypeRepository.save(skinType);
    }

    @Override
    public Optional<SkinType> findSkinTypeById(Long id) {
        return skinTypeRepository.findById(id);
    }

    @Override
    @Transactional(readOnly = true)  // 🔥 ADD THIS
    public List<SkinType> findAllSkinType() {
        return skinTypeRepository.findAllWithProductCount();
    }

    @Override
    public void deleteSkinType(Long id) {
        skinTypeRepository.deleteById(id);
    }

    @Override
    public SkinType updateSkinType(SkinType skinType, Long id) {
        SkinType oldSkinType = skinTypeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("SkinType not found with id: " + id));
        
        oldSkinType.setName(skinType.getName());
        
        if (skinType.getSlug() != null && !skinType.getSlug().isEmpty()) {
            oldSkinType.setSlug(skinType.getSlug());
        } else {
            oldSkinType.setSlug(generateSlug(skinType.getName()));
        }
        
        if (skinType.getStatus() != null) {
            oldSkinType.setStatus(skinType.getStatus());
        }
        if (skinType.getDescription() != null) {
            oldSkinType.setDescription(skinType.getDescription());
        }
        
        return skinTypeRepository.save(oldSkinType);
    }

    @Override
    public Optional<SkinType> findSkinTypeByName(String name) {
        return skinTypeRepository.findByName(name);
    }

    @Override
    public boolean existsByName(String name) {
        return skinTypeRepository.existsByName(name);
    }
    
    @Override
    public Optional<SkinType> findSkinTypeBySlug(String slug) {
        return skinTypeRepository.findBySlug(slug);
    }
    
    @Override
    public boolean existsBySlug(String slug) {
        return skinTypeRepository.existsBySlug(slug);
    }
    
    private String generateSlug(String name) {
        if (name == null) return "";
        return name.toLowerCase()
                .replaceAll("\\s+", "-")
                .replaceAll("[^a-z0-9-]", "")
                .replaceAll("-+", "-");
    }
}