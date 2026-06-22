package com.hmi.skincare_cosmetic.controller;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import com.hmi.skincare_cosmetic.dto.BrandDTO;
import com.hmi.skincare_cosmetic.dto.CategoryDTO;
import com.hmi.skincare_cosmetic.dto.ProductResponseDTO;
import com.hmi.skincare_cosmetic.dto.ProductUpdateRequest;
import com.hmi.skincare_cosmetic.dto.SkinTypeDTO;
import com.hmi.skincare_cosmetic.entity.Product;
import com.hmi.skincare_cosmetic.entity.ProductCategory;
import com.hmi.skincare_cosmetic.entity.ProductSkinType;
import com.hmi.skincare_cosmetic.service.FileService;
import com.hmi.skincare_cosmetic.service.ProductService;
import com.hmi.skincare_cosmetic.service.ReviewService;

@RestController
@RequestMapping("/products")
@CrossOrigin(origins = "*")
public class ProductController {

    private final ProductService productService;
    private final FileService fileService;

    public ProductController(ProductService productService, FileService fileService) {
        super();
        this.productService = productService;
        this.fileService = fileService;
    }

    @GetMapping("/all")
    public ResponseEntity<List<ProductResponseDTO>> getAllProducts() {
        List<Product> products = productService.findAllProducts();
        
        List<ProductResponseDTO> dtos = products.stream()
            .map(this::convertToDTO)
            .collect(Collectors.toList());
        
        return ResponseEntity.ok(dtos);
    }

    @GetMapping("/{id}")
    public ResponseEntity<ProductResponseDTO> getProductById(@PathVariable Long id) {
        Product product = productService.findProductById(id)
            .orElseThrow(() -> new RuntimeException("Product not found with id: " + id));
        
        return ResponseEntity.ok(convertToDTO(product));
    }

    @GetMapping("/by-category/{categoryId}")
    public ResponseEntity<List<ProductResponseDTO>> getProductsByCategory(@PathVariable Long categoryId) {
        List<Product> products = productService.findProductsByCategory(categoryId);
        List<ProductResponseDTO> dtos = products.stream()
            .map(this::convertToDTO)
            .collect(Collectors.toList());
        return ResponseEntity.ok(dtos);
    }

    @GetMapping("/by-skin-type/{skinTypeId}")
    public ResponseEntity<List<ProductResponseDTO>> getProductsBySkinType(@PathVariable Long skinTypeId) {
        List<Product> products = productService.findProductsBySkinType(skinTypeId);
        List<ProductResponseDTO> dtos = products.stream()
            .map(this::convertToDTO)
            .collect(Collectors.toList());
        return ResponseEntity.ok(dtos);
    }

    @GetMapping("/by-brand/{brandId}")
    public ResponseEntity<List<ProductResponseDTO>> getProductsByBrand(@PathVariable Long brandId) {
        List<Product> products = productService.findProductsByBrand(brandId);
        List<ProductResponseDTO> dtos = products.stream()
            .map(this::convertToDTO)
            .collect(Collectors.toList());
        return ResponseEntity.ok(dtos);
    }

    @GetMapping("/by-price")
    public ResponseEntity<List<ProductResponseDTO>> getProductsByPriceRange(
            @RequestParam Float minPrice,
            @RequestParam Float maxPrice) {
        List<Product> products = productService.findProductsByPriceRange(minPrice, maxPrice);
        List<ProductResponseDTO> dtos = products.stream()
            .map(this::convertToDTO)
            .collect(Collectors.toList());
        return ResponseEntity.ok(dtos);
    }

    // ✅ Helper method - safe conversion without lazy loading
    private ProductResponseDTO convertToDTO(Product product) {
        ProductResponseDTO dto = new ProductResponseDTO();
        dto.setId(product.getId());
        dto.setName(product.getName());
        dto.setPrice(product.getPrice());
        dto.setDescription(product.getDescription());
        dto.setStock(product.getStock());
        dto.setImageUrl(product.getImageUrl());
        dto.setAverageRating(product.getAverageRating() != null ? product.getAverageRating() : 0.0);
        dto.setReviewCount(product.getReviewCount() != null ? product.getReviewCount() : 0L);
        
        // Brand
        if (product.getBrand() != null) {
            BrandDTO brandDTO = new BrandDTO();
            brandDTO.setId(product.getBrand().getId());
            brandDTO.setName(product.getBrand().getName());
            brandDTO.setSlug(product.getBrand().getSlug());
            dto.setBrand(brandDTO);
        }
        
        // Categories - safely handle lazy loading
        List<CategoryDTO> categoryDTOs = new ArrayList<>();
        if (product.getProductCategories() != null) {
            for (ProductCategory pc : product.getProductCategories()) {
                if (pc != null && pc.getCategory() != null) {
                    CategoryDTO catDTO = new CategoryDTO();
                    catDTO.setId(pc.getCategory().getId());
                    catDTO.setName(pc.getCategory().getName());
                    catDTO.setSlug(pc.getCategory().getSlug());
                    categoryDTOs.add(catDTO);
                }
            }
        }
        dto.setCategories(categoryDTOs);
        
        // Skin Types - safely handle lazy loading
        List<SkinTypeDTO> skinTypeDTOs = new ArrayList<>();
        if (product.getProductSkinTypes() != null) {
            for (ProductSkinType pst : product.getProductSkinTypes()) {
                if (pst != null && pst.getSkinType() != null) {
                    SkinTypeDTO stDTO = new SkinTypeDTO();
                    stDTO.setId(pst.getSkinType().getId());
                    stDTO.setName(pst.getSkinType().getName());
                    stDTO.setSlug(pst.getSkinType().getSlug());
                    skinTypeDTOs.add(stDTO);
                }
            }
        }
        dto.setSkinTypes(skinTypeDTOs);
        
        return dto;
    }

    // ========== ADMIN METHODS ==========
    
    @PutMapping(value = "/admin/update/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Product> updateProduct(
            @PathVariable Long id,
            @RequestPart("product") ProductUpdateRequest request,
            @RequestPart(value = "image", required = false) MultipartFile image) throws IOException {
        
        Product product = new Product();
        product.setName(request.getName());
        product.setPrice(request.getPrice());
        product.setDescription(request.getDescription());
        product.setStock(request.getStock());
        
        if (image != null && !image.isEmpty()) {
            String imageUrl = fileService.saveImage(image);
            product.setImageUrl(imageUrl);
        }
        
        Product updatedProduct = productService.updateProduct(
            id, product, request.getBrandId(), 
            request.getCategoryIds(), request.getSkinTypeIds()
        );
        
        return ResponseEntity.ok(updatedProduct);
    }
    
    @DeleteMapping("/admin/delete/{id}")
    public ResponseEntity<String> deleteProduct(@PathVariable Long id) {
        productService.deleteProduct(id);
        return ResponseEntity.ok("Product deleted successfully");
    }
}