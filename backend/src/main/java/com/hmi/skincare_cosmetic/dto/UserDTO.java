package com.hmi.skincare_cosmetic.dto;

import com.hmi.skincare_cosmetic.entity.User;
import java.time.LocalDateTime;

public class UserDTO {
    
    private Long id;
    private String name;
    private String email;
    private String role;
    private String status;
    private String phone;
    private String address;
    private LocalDateTime createdAt;
    private Long totalOrders;        //  Order count
    private String skinTypeName;      //  Optional: user's skin type name
    
    public UserDTO() {}
    
    public UserDTO(User user, Long totalOrders) {
        this.id = user.getId();
        this.name = user.getName();
        this.email = user.getEmail();
        this.role = user.getRole();
        this.status = user.getStatus();
        this.phone = user.getPhone();
        this.address = user.getAddress();
        this.createdAt = user.getCreatedAt();
        this.totalOrders = totalOrders;
        if (user.getSkinType() != null) {
            this.skinTypeName = user.getSkinType().getName();
        }
    }
    
    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    
    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }
    
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
    
    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }
    
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    
    public Long getTotalOrders() { return totalOrders; }
    public void setTotalOrders(Long totalOrders) { this.totalOrders = totalOrders; }
    
    public String getSkinTypeName() { return skinTypeName; }
    public void setSkinTypeName(String skinTypeName) { this.skinTypeName = skinTypeName; }
}