package com.hmi.skincare_cosmetic.service;

import com.hmi.skincare_cosmetic.entity.Wishlist;
import java.util.List;

public interface WishlistService {
    
    Wishlist addToWishlist(Long userId, Long productId);
    
    void removeFromWishlist(Long userId, Long productId);
    
    List<Wishlist> getUserWishlist(Long userId);
    
    boolean isInWishlist(Long userId, Long productId);
    
    long getWishlistCount(Long userId);
}