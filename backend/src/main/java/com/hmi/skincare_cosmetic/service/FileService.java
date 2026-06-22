package com.hmi.skincare_cosmetic.service;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

@Service
public class FileService {
    
    // Product images directory
    private final String PRODUCT_UPLOAD_DIR = "uploads/products/";
    
    // Payment proof images directory
    private final String PROOF_UPLOAD_DIR = "uploads/proofs/";
    
    /**
     * Save product image
     */
    public String saveProductImage(MultipartFile file) throws IOException {
        return saveImage(file, PRODUCT_UPLOAD_DIR);
    }
    
    /**
     * Save payment proof image
     */
    public String saveProofImage(MultipartFile file) throws IOException {
        return saveImage(file, PROOF_UPLOAD_DIR);
    }
    
    /**
     * Generic image save method
     */
    private String saveImage(MultipartFile file, String uploadDir) throws IOException {
        // Create directory if not exists
        Path uploadPath = Paths.get(uploadDir);
        if (!Files.exists(uploadPath)) {
            Files.createDirectories(uploadPath);
            System.out.println("Created directory: " + uploadPath.toAbsolutePath());
        }
        
        // Generate unique filename
        String originalFilename = file.getOriginalFilename();
        String extension = originalFilename.substring(originalFilename.lastIndexOf("."));
        String filename = UUID.randomUUID().toString() + extension;
        
        // Save file
        Path filePath = uploadPath.resolve(filename);
        Files.copy(file.getInputStream(), filePath);
        
        System.out.println("File saved to: " + filePath.toAbsolutePath());
        
        // Return URL for database
        return "/" + uploadDir + filename;
    }
    
    // Keep old method for backward compatibility
    public String saveImage(MultipartFile file) throws IOException {
        return saveProductImage(file);
    }
}