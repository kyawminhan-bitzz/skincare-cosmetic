package com.hmi.skincare_cosmetic.service;

import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;

import com.hmi.skincare_cosmetic.entity.Brand;
import com.hmi.skincare_cosmetic.repository.BrandRepository;

@Service
public class BrandServiceImpl implements BrandService {
    
    private final BrandRepository brandRepository;

    public BrandServiceImpl(BrandRepository brandRepository) {
        super();
        this.brandRepository = brandRepository;
    }

    @Override
    public Brand createBrand(Brand brand) {
        //Auto-generate slug if not provided
        if (brand.getSlug() == null || brand.getSlug().isEmpty()) {
            brand.setSlug(generateSlug(brand.getName()));
        }
        return brandRepository.save(brand);
    }

    @Override
    public Optional<Brand> findBrandById(Long id) {
        return brandRepository.findById(id);
    }

    @Override
    public List<Brand> findAllBrand() {
        return brandRepository.findAll();
    }

    @Override
    public void deleteBrand(Long id) {
        brandRepository.deleteById(id);
    }

    @Override
    public Brand updateBrand(Brand brand, Long id) {
        Brand oldBrand = brandRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Brand not found with id: " + id));
        
        // Update basic fields
        oldBrand.setName(brand.getName());
        
        //Update slug if provided, otherwise generate from name
        if (brand.getSlug() != null && !brand.getSlug().isEmpty()) {
            oldBrand.setSlug(brand.getSlug());
        } else {
            oldBrand.setSlug(generateSlug(brand.getName()));
        }
        
        //Update status and description if provided
        if (brand.getStatus() != null) {
            oldBrand.setStatus(brand.getStatus());
        }
        if (brand.getDescription() != null) {
            oldBrand.setDescription(brand.getDescription());
        }
        
        return brandRepository.save(oldBrand);
    }

    @Override
    public Optional<Brand> findBrandByName(String name) {
        return brandRepository.findByName(name);
    }

    @Override
    public boolean existsByName(String name) {
        return brandRepository.existsByName(name);
    }
    
    //NEW METHODS FOR SLUG
    @Override
    public Optional<Brand> findBrandBySlug(String slug) {
        return brandRepository.findBySlug(slug);
    }
    
    @Override
    public boolean existsBySlug(String slug) {
        return brandRepository.existsBySlug(slug);
    }
    
    //Helper method to generate slug from name
    private String generateSlug(String name) {
        if (name == null) return "";
        return name.toLowerCase()
                .replaceAll("\\s+", "-")      // space -> hyphen
                .replaceAll("[^a-z0-9-]", "") // remove special characters
                .replaceAll("-+", "-");       // multiple hyphens -> single hyphen
    }
}