package com.hmi.skincare_cosmetic.service;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.hmi.skincare_cosmetic.entity.Cart;
import com.hmi.skincare_cosmetic.entity.CartItem;
import com.hmi.skincare_cosmetic.entity.Product;
import com.hmi.skincare_cosmetic.entity.User;
import com.hmi.skincare_cosmetic.repository.CartItemRepository;
import com.hmi.skincare_cosmetic.repository.CartRepository;
import com.hmi.skincare_cosmetic.repository.ProductRepository;

@Service
@Transactional
public class CartServiceImpl implements CartService {

    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final ProductRepository productRepository;
    private final UserService userService;

    public CartServiceImpl(CartRepository cartRepository,
                           CartItemRepository cartItemRepository,
                           ProductRepository productRepository,
                           UserService userService) {
        this.cartRepository = cartRepository;
        this.cartItemRepository = cartItemRepository;
        this.productRepository = productRepository;
        this.userService = userService;
    }

    @Override
    public Cart createCart(User user) {
        Cart cart = new Cart();
        cart.setUser(user);
        cart.setTotalPrice(0.0f);
        return cartRepository.save(cart);
    }

    @Override
    public Optional<Cart> getCartByUserId(Long userId) {
        return cartRepository.findByUserId(userId);
    }

    @Override
    public Optional<Cart> getCartById(Long cartId) {
        return cartRepository.findById(cartId);
    }

    @Override
    public Cart addItemToCart(Long userId, Long productId, Long quantity) {
        
        User user = userService.findUserById(userId)
            .orElseThrow(() -> new RuntimeException("User not found with id: " + userId));
        
        Cart cart = cartRepository.findByUserId(userId)
            .orElseGet(() -> createCart(user));
        
        Product product = productRepository.findById(productId)
            .orElseThrow(() -> new RuntimeException("Product not found with id: " + productId));
        
        Optional<CartItem> existingItem = cartItemRepository.findByCartIdAndProductId(cart.getId(), productId);
        
        if (existingItem.isPresent()) {
            CartItem item = existingItem.get();
            item.setQuantity(item.getQuantity() + quantity);
            cartItemRepository.save(item);
        } else {
            CartItem newItem = new CartItem();
            newItem.setCart(cart);
            newItem.setProduct(product);
            newItem.setQuantity(quantity);
            newItem.setItemPrice(product.getPrice());
            cartItemRepository.save(newItem);
            
            if (cart.getCartItems() == null) {
                cart.setCartItems(new ArrayList<>());
            }
            cart.getCartItems().add(newItem);
        }
        
        Float total = calculateTotalPrice(cart.getId());
        cart.setTotalPrice(total);
        
        return cartRepository.save(cart);
    }

    @Override
    public Cart updateItemQuantity(Long userId, Long productId, Long quantity) {
        Cart cart = cartRepository.findByUserId(userId)
            .orElseThrow(() -> new RuntimeException("Cart not found for user: " + userId));
        
        CartItem cartItem = cartItemRepository.findByCartIdAndProductId(cart.getId(), productId)
            .orElseThrow(() -> new RuntimeException("Product not found in cart"));
        
        if (quantity <= 0) {
            cartItemRepository.delete(cartItem);
            cart.getCartItems().remove(cartItem);
        } else {
            cartItem.setQuantity(quantity);
            cartItemRepository.save(cartItem);
        }
        
        Float total = calculateTotalPrice(cart.getId());
        cart.setTotalPrice(total);
        
        return cartRepository.save(cart);
    }

    @Override
    public Cart removeItemFromCart(Long userId, Long productId) {
        Cart cart = cartRepository.findByUserId(userId)
            .orElseThrow(() -> new RuntimeException("Cart not found for user: " + userId));
        
        cartItemRepository.deleteByCartIdAndProductId(cart.getId(), productId);
        
        Float total = calculateTotalPrice(cart.getId());
        cart.setTotalPrice(total);
        
        return cartRepository.save(cart);
    }

    @Override
    public Cart clearCart(Long userId) {
        Cart cart = cartRepository.findByUserId(userId)
            .orElseThrow(() -> new RuntimeException("Cart not found for user: " + userId));
        
        cartItemRepository.deleteByCartId(cart.getId());
        cart.getCartItems().clear();
        cart.setTotalPrice(0.0f);
        
        return cartRepository.save(cart);
    }

    @Override
    public List<CartItem> getCartItems(Long userId) {
        Cart cart = cartRepository.findByUserId(userId)
            .orElseThrow(() -> new RuntimeException("Cart not found for user: " + userId));
        
        return cartItemRepository.findByCartId(cart.getId());
    }

    @Override
    public Float calculateTotalPrice(Long cartId) {
        List<CartItem> items = cartItemRepository.findByCartId(cartId);
        
        float total = 0.0f;
        for (CartItem item : items) {
            if (item.getProduct() != null && item.getQuantity() != null) {
                total += item.getProduct().getPrice() * item.getQuantity();
            }
        }
        return total;
    }
}