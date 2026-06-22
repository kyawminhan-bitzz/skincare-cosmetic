package com.hmi.skincare_cosmetic.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.hmi.skincare_cosmetic.entity.Cart;
import com.hmi.skincare_cosmetic.entity.User;

public interface CartRepository extends JpaRepository<Cart, Long> {
    
    Optional<Cart> findByUserId(Long userId);
    
    Optional<Cart> findByUser(User user);
    
    boolean existsByUserId(Long userId);
}
