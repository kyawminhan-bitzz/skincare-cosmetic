package com.hmi.skincare_cosmetic.service;

import com.hmi.skincare_cosmetic.entity.Order;

public interface CheckoutService {
    
    Order checkoutFromCart(Long userId);
}