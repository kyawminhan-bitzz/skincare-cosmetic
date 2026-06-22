package com.hmi.skincare_cosmetic.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.hmi.skincare_cosmetic.entity.Cart;
import com.hmi.skincare_cosmetic.entity.CartItem;
import com.hmi.skincare_cosmetic.entity.Order;
import com.hmi.skincare_cosmetic.service.CartService;
import com.hmi.skincare_cosmetic.service.CheckoutService;

@RestController
@RequestMapping("/cart")
@CrossOrigin(origins = "*")
public class CartController {

    private final CartService cartService;
    private final CheckoutService checkoutService;  

    public CartController(CartService cartService, CheckoutService checkoutService) {
        this.cartService = cartService;
        this.checkoutService = checkoutService;
    }

    // User ID နဲ့ Cart ကြည့်
    @GetMapping("/{userId}")
    public ResponseEntity<Cart> getCartByUserId(@PathVariable Long userId) {
        Cart cart = cartService.getCartByUserId(userId)
            .orElseThrow(() -> new RuntimeException("Cart not found for user: " + userId));
        return ResponseEntity.ok(cart);
    }

    @GetMapping("/{userId}/items")
    public ResponseEntity<List<CartItem>> getCartItems(@PathVariable Long userId) {
        List<CartItem> items = cartService.getCartItems(userId);
        return ResponseEntity.ok(items);
    }

    @PostMapping("/{userId}/add")
    public ResponseEntity<Cart> addToCart(
            @PathVariable Long userId,
            @RequestParam Long productId,
            @RequestParam(defaultValue = "1") Long quantity) {
        
        Cart updatedCart = cartService.addItemToCart(userId, productId, quantity);
        return ResponseEntity.ok(updatedCart);
    }

    @PutMapping("/{userId}/update")
    public ResponseEntity<Cart> updateQuantity(
            @PathVariable Long userId,
            @RequestParam Long productId,
            @RequestParam Long quantity) {
        
        Cart updatedCart = cartService.updateItemQuantity(userId, productId, quantity);
        return ResponseEntity.ok(updatedCart);
    }

    @DeleteMapping("/{userId}/remove")
    public ResponseEntity<Cart> removeFromCart(
            @PathVariable Long userId,
            @RequestParam Long productId) {
        
        Cart updatedCart = cartService.removeItemFromCart(userId, productId);
        return ResponseEntity.ok(updatedCart);
    }

    @DeleteMapping("/{userId}/clear")
    public ResponseEntity<Cart> clearCart(@PathVariable Long userId) {
        Cart clearedCart = cartService.clearCart(userId);
        return ResponseEntity.ok(clearedCart);
    }
    
    @GetMapping("/{userId}/total")
    public ResponseEntity<Float> getCartTotal(@PathVariable Long userId) {
        Cart cart = cartService.getCartByUserId(userId)
            .orElseThrow(() -> new RuntimeException("Cart not found for user: " + userId));
        return ResponseEntity.ok(cart.getTotalPrice());
    }
    
    @PostMapping("/{userId}/checkout")
    public ResponseEntity<Order> checkout(@PathVariable Long userId) {
        Order order = checkoutService.checkoutFromCart(userId);
        return ResponseEntity.ok(order);
    }
}