package com.hmi.skincare_cosmetic.service;

import java.util.List;
import java.util.Map;
import java.util.Optional;

import com.hmi.skincare_cosmetic.dto.UserDTO;
import com.hmi.skincare_cosmetic.entity.SkinType;
import com.hmi.skincare_cosmetic.entity.User;

public interface UserService {
    User createUser(User user);
    Optional<User> findUserById(Long id);
    List<User> findAllUsers();
    List<UserDTO> findAllUsersWithOrderCounts();  // ✅ NEW
    UserDTO getUserWithOrderCount(Long id);       // ✅ NEW
    void deleteUser(Long id);
    User updateUser(User user, Long id);
    
    Optional<User> findUserByEmail(String email);
    boolean existsByEmail(String email);
    
    User updateUserSkinType(Long userId, Long skinTypeId);
    SkinType getUserSkinType(Long userId);
    
    // ✅ NEW
    Map<Long, Long> getUserOrderCounts();
}