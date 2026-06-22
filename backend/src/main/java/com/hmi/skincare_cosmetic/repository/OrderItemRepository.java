package com.hmi.skincare_cosmetic.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.hmi.skincare_cosmetic.entity.OrderItem;

public interface OrderItemRepository extends JpaRepository<OrderItem, Long>{
	List<OrderItem> findByOrderId(Long orderId);
}
