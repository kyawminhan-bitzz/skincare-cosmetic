package com.hmi.skincare_cosmetic.service;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.hmi.skincare_cosmetic.dto.UserDTO;
import com.hmi.skincare_cosmetic.entity.SkinType;
import com.hmi.skincare_cosmetic.entity.User;
import com.hmi.skincare_cosmetic.repository.SkinTypeRepository;
import com.hmi.skincare_cosmetic.repository.UserRepository;

@Service
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final SkinTypeRepository skinTypeRepository;

    public UserServiceImpl(UserRepository userRepository, 
                          PasswordEncoder passwordEncoder,
                          SkinTypeRepository skinTypeRepository) { 
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.skinTypeRepository = skinTypeRepository;
        System.out.println("✅ UserServiceImpl initialized");
    }

    @Override
    public User createUser(User user) {
        System.out.println("📝 UserServiceImpl.createUser() called");
        
        if (user.getRole() == null) {
            user.setRole("USER");
        }
        if (user.getStatus() == null) {
            user.setStatus("Active");
        }
        if (user.getCreatedAt() == null) {
            user.setCreatedAt(LocalDateTime.now());
        }
        
        User savedUser = userRepository.save(user);
        System.out.println("✅ User saved with ID: " + savedUser.getId());
        
        return savedUser;
    }

    @Override
    public Optional<User> findUserById(Long id) {
        return userRepository.findById(id);
    }

    @Override
    public List<User> findAllUsers() {
        return userRepository.findAll();
    }
    
    // ✅ NEW - Get all users with order counts as DTO
    @Override
    public List<UserDTO> findAllUsersWithOrderCounts() {
        List<User> users = userRepository.findAll();
        Map<Long, Long> orderCounts = getUserOrderCounts();
        
        return users.stream()
            .map(user -> new UserDTO(user, orderCounts.getOrDefault(user.getId(), 0L)))
            .collect(Collectors.toList());
    }
    
    // ✅ NEW - Get single user with order count as DTO
    @Override
    public UserDTO getUserWithOrderCount(Long id) {
        User user = userRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("User not found with id: " + id));
        long orderCount = userRepository.getOrderCountByUserId(id);
        
        return new UserDTO(user, orderCount);
    }
    
    // ✅ NEW - Get order counts map
    @Override
    public Map<Long, Long> getUserOrderCounts() {
        List<Object[]> results = userRepository.findAllUsersWithOrderCounts();
        Map<Long, Long> orderCounts = new HashMap<>();
        
        for (Object[] row : results) {
            Long userId = (Long) row[0];
            Long count = (Long) row[1];
            orderCounts.put(userId, count);
        }
        
        return orderCounts;
    }

    @Override
    public void deleteUser(Long id) {
        userRepository.deleteById(id);
    }

    @Override
    public User updateUser(User user, Long id) {
        User existingUser = userRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("User not found with id: " + id));
        
        if (user.getName() != null) {
            existingUser.setName(user.getName());
        }
        if (user.getEmail() != null) {
            existingUser.setEmail(user.getEmail());
        }
        if (user.getRole() != null) {
            existingUser.setRole(user.getRole());
        }
        if (user.getStatus() != null && !user.getStatus().isEmpty()) {
            existingUser.setStatus(user.getStatus());
        }
        if (user.getPhone() != null) {
            existingUser.setPhone(user.getPhone());
        }
        if (user.getAddress() != null) {
            existingUser.setAddress(user.getAddress());
        }
        
        if (user.getSkinType() != null) {
            existingUser.setSkinType(user.getSkinType());
        }
        
        if (user.getPassword() != null && !user.getPassword().isEmpty()) {
            if (!user.getPassword().startsWith("$2a$")) {
                String encodedPassword = passwordEncoder.encode(user.getPassword());
                existingUser.setPassword(encodedPassword);
            } else {
                existingUser.setPassword(user.getPassword());
            }
        }
        
        existingUser.setUpdatedAt(LocalDateTime.now());
        
        return userRepository.save(existingUser);
    }
    
    @Override
    public Optional<User> findUserByEmail(String email) {
        return userRepository.findByEmail(email);
    }
    
    @Override
    public boolean existsByEmail(String email) {
        return userRepository.existsByEmail(email);
    }
    
    public User updateUserSkinType(Long userId, Long skinTypeId) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new RuntimeException("User not found"));
        
        SkinType skinType = skinTypeRepository.findById(skinTypeId)
            .orElseThrow(() -> new RuntimeException("Skin type not found"));
        
        user.setSkinType(skinType);
        user.setUpdatedAt(LocalDateTime.now());
        
        return userRepository.save(user);
    }
    
    public SkinType getUserSkinType(Long userId) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new RuntimeException("User not found"));
        return user.getSkinType();
    }
}