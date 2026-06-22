package com.hmi.skincare_cosmetic.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebConfig implements WebMvcConfigurer {
    
    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        //Product images - support both trailing slash and no slash
        registry.addResourceHandler("/uploads/products/**")
                .addResourceLocations("file:uploads/products/");
        
        //Alternative path without products folder
        registry.addResourceHandler("/uploads/**")
                .addResourceLocations("file:uploads/");
        
        // Payment proof images
        registry.addResourceHandler("/uploads/proofs/**")
                .addResourceLocations("file:uploads/proofs/");
        
        //For debugging - log the path
        System.out.println("✅ Static resource handlers configured");
        System.out.println("   - /uploads/products/** -> file:uploads/products/");
        System.out.println("   - /uploads/** -> file:uploads/");
    }
}