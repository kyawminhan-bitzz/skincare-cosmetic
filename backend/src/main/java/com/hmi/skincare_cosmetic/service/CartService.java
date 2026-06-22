package com.hmi.skincare_cosmetic.service;

import java.util.List;
import java.util.Optional;

import com.hmi.skincare_cosmetic.entity.Cart;
import com.hmi.skincare_cosmetic.entity.CartItem;
import com.hmi.skincare_cosmetic.entity.User;

public interface CartService {
    
    Cart createCart(User user);
    
    Optional<Cart> getCartByUserId(Long userId);
    
    Optional<Cart> getCartById(Long cartId);
    
    Cart addItemToCart(Long userId, Long productId, Long quantity);
    
    Cart updateItemQuantity(Long userId, Long productId, Long quantity);
    
    Cart removeItemFromCart(Long userId, Long productId);
    
    Cart clearCart(Long userId);
    
    List<CartItem> getCartItems(Long userId);
    
    Float calculateTotalPrice(Long cartId);
}