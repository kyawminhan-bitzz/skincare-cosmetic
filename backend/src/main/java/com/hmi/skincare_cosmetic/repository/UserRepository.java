package com.hmi.skincare_cosmetic.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import com.hmi.skincare_cosmetic.entity.User;

public interface UserRepository extends JpaRepository<User, Long> {
    
    Optional<User> findByEmail(String email);
    
    List<User> findByRole(String role);
    
    boolean existsByEmail(String email);
    
    List<User> findByNameContainingIgnoreCase(String name);
    
    long countByRole(String role);
    
    User findByVerificationToken(String token);
    
    // ✅ Get all users with their order counts
    @Query("SELECT u.id, COUNT(o.id) FROM User u LEFT JOIN u.orders o GROUP BY u.id")
    List<Object[]> findAllUsersWithOrderCounts();
    
    // ✅ Get order count for a single user
    @Query("SELECT COUNT(o.id) FROM Order o WHERE o.user.id = :userId")
    long getOrderCountByUserId(Long userId);
}