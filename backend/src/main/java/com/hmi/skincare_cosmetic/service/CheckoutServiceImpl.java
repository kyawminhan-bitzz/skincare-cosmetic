package com.hmi.skincare_cosmetic.service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.hmi.skincare_cosmetic.entity.Cart;
import com.hmi.skincare_cosmetic.entity.CartItem;
import com.hmi.skincare_cosmetic.entity.Order;
import com.hmi.skincare_cosmetic.entity.OrderItem;
import com.hmi.skincare_cosmetic.entity.User;
import com.hmi.skincare_cosmetic.repository.CartRepository;
import com.hmi.skincare_cosmetic.repository.OrderItemRepository;
import com.hmi.skincare_cosmetic.repository.OrderRepository;
import com.hmi.skincare_cosmetic.repository.UserRepository;

@Service
@Transactional
public class CheckoutServiceImpl implements CheckoutService {

    private final CartRepository cartRepository;
    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final UserRepository userRepository;
    private final CartService cartService;

    public CheckoutServiceImpl(CartRepository cartRepository,
                               OrderRepository orderRepository,
                               OrderItemRepository orderItemRepository,
                               UserRepository userRepository,
                               CartService cartService) {
        this.cartRepository = cartRepository;
        this.orderRepository = orderRepository;
        this.orderItemRepository = orderItemRepository;
        this.userRepository = userRepository;
        this.cartService = cartService;
    }

    @Override
    public Order checkoutFromCart(Long userId) {
        
        // 1. User ကိုရှာမယ်
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new RuntimeException("User not found with id: " + userId));
        
        // 2. User ရဲ့ Cart ကိုရှာမယ်
        Cart cart = cartRepository.findByUserId(userId)
            .orElseThrow(() -> new RuntimeException("Cart not found for user: " + userId));
        
        // 3. Cart ထဲမှာ items ရှိမရှိစစ်မယ်
        if (cart.getCartItems() == null || cart.getCartItems().isEmpty()) {
            throw new RuntimeException("Cannot checkout empty cart");
        }
        
        // 4. Order အသစ်ဆောက်မယ်
        Order order = new Order();
        order.setUser(user);
        order.setCreatedAt(LocalDateTime.now());
        order.setStatus("PENDING");
        order.setTotalPrice(cart.getTotalPrice());
        
        // 5. Order ကိုသိမ်းမယ်
        Order savedOrder = orderRepository.save(order);
        
        // 6. CartItem တွေကို OrderItem အဖြစ်ပြောင်းပြီး သိမ်းမယ်
        List<OrderItem> orderItems = new ArrayList<>();
        for (CartItem cartItem : cart.getCartItems()) {
            OrderItem orderItem = new OrderItem();
            orderItem.setOrder(savedOrder);
            orderItem.setProduct(cartItem.getProduct());
            orderItem.setQuantity(cartItem.getQuantity());
            orderItem.setPrice(cartItem.getProduct().getPrice());
            orderItemRepository.save(orderItem);  // တစ်ခုချင်းသိမ်းမယ်
            orderItems.add(orderItem);
        }
        
        // 7. Order ထဲကိုထည့်မယ်
        savedOrder.setOrderItems(orderItems);
        
        // 8. Cart ကိုရှင်းမယ်
        cartService.clearCart(userId);
        
        return savedOrder;
    }
}