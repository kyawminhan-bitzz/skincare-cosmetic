package com.hmi.skincare_cosmetic.service;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.hmi.skincare_cosmetic.entity.Brand;
import com.hmi.skincare_cosmetic.entity.Category;
import com.hmi.skincare_cosmetic.entity.Product;
import com.hmi.skincare_cosmetic.entity.ProductCategory;
import com.hmi.skincare_cosmetic.entity.ProductSkinType;
import com.hmi.skincare_cosmetic.entity.SkinType;
import com.hmi.skincare_cosmetic.repository.ProductCategoryRepository;
import com.hmi.skincare_cosmetic.repository.ProductRepository;
import com.hmi.skincare_cosmetic.repository.ProductSkinTypeRepository;

@Service
@Transactional
public class ProductServiceImpl implements ProductService {

    private final ProductRepository productRepository;
    private final ProductCategoryRepository productCategoryRepository;
    private final ProductSkinTypeRepository productSkinTypeRepository;
    private final CategoryService categoryService;
    private final SkinTypeService skinTypeService;
    private final BrandService brandService;
    private final ReviewService reviewService;

    public ProductServiceImpl(ProductRepository productRepository,
                              ProductCategoryRepository productCategoryRepository,
                              ProductSkinTypeRepository productSkinTypeRepository,
                              CategoryService categoryService,
                              SkinTypeService skinTypeService,
                              BrandService brandService,
                              ReviewService reviewService) {  
        this.productRepository = productRepository;
        this.productCategoryRepository = productCategoryRepository;
        this.productSkinTypeRepository = productSkinTypeRepository;
        this.categoryService = categoryService;
        this.skinTypeService = skinTypeService;
        this.brandService = brandService;
        this.reviewService = reviewService;
    }

    @Override
    public Product createProduct(Product product, Long brandId, List<Long> categoryIds, List<Long> skinTypeIds) {
        
        // Set brand
        if (brandId != null) {
            Brand brand = brandService.findBrandById(brandId)
                .orElseThrow(() -> new RuntimeException("Brand not found with id: " + brandId));
            product.setBrand(brand);
        }
        
        // Save product
        Product savedProduct = productRepository.save(product);
        
        // Link categories
        if (categoryIds != null && !categoryIds.isEmpty()) {
            for (Long categoryId : categoryIds) {
                Category category = categoryService.findCategoryById(categoryId)
                    .orElseThrow(() -> new RuntimeException("Category not found with id: " + categoryId));
                
                ProductCategory pc = new ProductCategory();
                pc.setProduct(savedProduct);
                pc.setCategory(category);
                productCategoryRepository.save(pc);
            }
        }
        
        // Link skin types
        if (skinTypeIds != null && !skinTypeIds.isEmpty()) {
            for (Long skinTypeId : skinTypeIds) {
                SkinType skinType = skinTypeService.findSkinTypeById(skinTypeId)
                    .orElseThrow(() -> new RuntimeException("SkinType not found with id: " + skinTypeId));
                
                ProductSkinType pst = new ProductSkinType();
                pst.setProduct(savedProduct);
                pst.setSkinType(skinType);
                productSkinTypeRepository.save(pst);
            }
        }
        
        return savedProduct;
    }

    @Override
    public Optional<Product> findProductById(Long id) {
        // ✅ Use the new method with FETCH JOIN
        Optional<Product> productOpt = productRepository.findByIdWithAllDetails(id);
        
        if (productOpt.isPresent()) {
            Product product = productOpt.get();
            // Get rating in bulk (just for this product)
            Double avgRating = reviewService.getAverageRatingByProductId(id);
            Long reviewCount = reviewService.getReviewCountByProductId(id);
            
            product.setAverageRating(avgRating != null ? avgRating : 0.0);
            product.setReviewCount(reviewCount != null ? reviewCount : 0L);
        }
        
        return productOpt;
    }

    @Override
    public List<Product> findAllProducts() {
        // ✅ Use the method WITHOUT SkinTypes (for product list)
        List<Product> products = productRepository.findAllWithBrandAndCategories();
        
        if (products == null || products.isEmpty()) {
            return List.of();
        }
        
        // Bulk fetch ratings
        List<Long> productIds = products.stream()
            .map(Product::getId)
            .collect(Collectors.toList());
        
        Map<Long, Double> avgRatings = reviewService.getAverageRatingsByProductIds(productIds);
        Map<Long, Long> reviewCounts = reviewService.getReviewCountsByProductIds(productIds);
        
        for (Product product : products) {
            product.setAverageRating(avgRatings.getOrDefault(product.getId(), 0.0));
            product.setReviewCount(reviewCounts.getOrDefault(product.getId(), 0L));
        }
        
        return products;
    }

    @Override
    public Product updateProduct(Long id, Product product, Long brandId, List<Long> categoryIds, List<Long> skinTypeIds) {
        
        Product existingProduct = productRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Product not found with id: " + id));
        
        // Basic fields update
        existingProduct.setName(product.getName());
        existingProduct.setPrice(product.getPrice());
        existingProduct.setDescription(product.getDescription());
        existingProduct.setStock(product.getStock());
        
        if (product.getImageUrl() != null && !product.getImageUrl().isEmpty()) {
            existingProduct.setImageUrl(product.getImageUrl());
        }
        
        // Update brand
        if (brandId != null) {
            Brand brand = brandService.findBrandById(brandId)
                .orElseThrow(() -> new RuntimeException("Brand not found with id: " + brandId));
            existingProduct.setBrand(brand);
        } else {
            existingProduct.setBrand(null);
        }
        
        // 🔥 FIX: Update categories - Clear existing and add new
        if (categoryIds != null) {
            // Remove all existing product-category relationships
            List<ProductCategory> oldCategories = productCategoryRepository.findByProductId(id);
            if (oldCategories != null && !oldCategories.isEmpty()) {
                productCategoryRepository.deleteAllInBatch(oldCategories);  // Use deleteAllInBatch instead
            }
            
            // Add new categories
            if (!categoryIds.isEmpty()) {
                for (Long categoryId : categoryIds) {
                    Category category = categoryService.findCategoryById(categoryId)
                        .orElseThrow(() -> new RuntimeException("Category not found with id: " + categoryId));
                    
                    ProductCategory pc = new ProductCategory();
                    pc.setProduct(existingProduct);
                    pc.setCategory(category);
                    productCategoryRepository.save(pc);
                }
            }
        }
        
        // 🔥 FIX: Update skin types - Clear existing and add new
        if (skinTypeIds != null) {
            // Remove all existing product-skinType relationships
            List<ProductSkinType> oldSkinTypes = productSkinTypeRepository.findByProductId(id);
            if (oldSkinTypes != null && !oldSkinTypes.isEmpty()) {
                productSkinTypeRepository.deleteAllInBatch(oldSkinTypes);  // Use deleteAllInBatch instead
            }
            
            // Add new skin types
            if (!skinTypeIds.isEmpty()) {
                for (Long skinTypeId : skinTypeIds) {
                    SkinType skinType = skinTypeService.findSkinTypeById(skinTypeId)
                        .orElseThrow(() -> new RuntimeException("SkinType not found with id: " + skinTypeId));
                    
                    ProductSkinType pst = new ProductSkinType();
                    pst.setProduct(existingProduct);
                    pst.setSkinType(skinType);
                    productSkinTypeRepository.save(pst);
                }
            }
        }
        
        // Clear collections to avoid Hibernate issues
        existingProduct.getProductCategories().clear();
        existingProduct.getProductSkinTypes().clear();
        
        Product savedProduct = productRepository.save(existingProduct);
        
        // Re-fetch to get updated relationships
        return productRepository.findById(savedProduct.getId()).orElse(savedProduct);
    }

    @Override
    public Product updateProduct(Product product, Long id) {
        Product existingProduct = productRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Product not found with id: " + id));
        
        existingProduct.setName(product.getName());
        existingProduct.setPrice(product.getPrice());
        existingProduct.setDescription(product.getDescription());
        existingProduct.setStock(product.getStock());
        
        if (product.getImageUrl() != null && !product.getImageUrl().isEmpty()) {
            existingProduct.setImageUrl(product.getImageUrl());
        }
        
        return productRepository.save(existingProduct);
    }

    @Override
    public void deleteProduct(Long id) {
        productRepository.deleteById(id);
    }
    
    @Override
    public List<Product> findProductsByCategory(Long categoryId) {
        // ✅ Already fixed in repository
        return productCategoryRepository.findProductsByCategoryId(categoryId);
    }
    
    @Override
    public List<Product> findProductsBySkinType(Long skinTypeId) {
        // ✅ Use the fixed method with FETCH JOIN
        return productSkinTypeRepository.findProductsBySkinTypeIdWithDetails(skinTypeId);
    }
    
    @Override
    public List<Product> findProductsByBrand(Long brandId) {
        // ✅ Use the fixed method with FETCH JOIN
        return productRepository.findByBrandIdWithDetails(brandId);
    }
    
    @Override
    public List<Product> findProductsByPriceRange(Float minPrice, Float maxPrice) {
        // ✅ Use the fixed method with FETCH JOIN
        return productRepository.findByPriceRangeWithDetails(minPrice, maxPrice);
    }
}