package com.hmi.skincare_cosmetic.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.List;

import com.fasterxml.jackson.annotation.JsonIgnore;

@Entity
@Table(name = "users")
public class User {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    private String name;
    private String email;
    private String password;
    private String role = "USER";
    private String status = "Active";
    
    private String phone;
    private String address;
    
    //Email verification fields
    @Column(name = "email_verified")
    private boolean emailVerified = false;
    
    @Column(name = "verification_token")
    private String verificationToken;
    
    @Column(name = "token_expiry_date")
    private LocalDateTime tokenExpiryDate;
    
    //User's skin type (Many to One relationship)
    @ManyToOne
    @JoinColumn(name = "skin_type_id")
    private SkinType skinType;
    
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    
    @OneToMany(mappedBy = "user", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    @JsonIgnore
    private List<Order> orders;
    
    @OneToMany(mappedBy = "user", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    @JsonIgnore
    private List<Review> reviews;
    
    @OneToMany(mappedBy = "user", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    @JsonIgnore
    private List<Payment> payments;
    
    public User() {}
    
    public User(Long id, String name, String email, String password, String role, String status, String phone,
                String address, boolean emailVerified, String verificationToken, LocalDateTime tokenExpiryDate,
                LocalDateTime createdAt, LocalDateTime updatedAt, List<Order> orders, List<Review> reviews,
                List<Payment> payments, SkinType skinType) {
        super();
        this.id = id;
        this.name = name;
        this.email = email;
        this.password = password;
        this.role = role;
        this.status = status;
        this.phone = phone;
        this.address = address;
        this.emailVerified = emailVerified;
        this.verificationToken = verificationToken;
        this.tokenExpiryDate = tokenExpiryDate;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
        this.orders = orders;
        this.reviews = reviews;
        this.payments = payments;
        this.skinType = skinType;
    }

    public User(String name, String email, String password, String role, String status, String phone, String address,
                boolean emailVerified, String verificationToken, LocalDateTime tokenExpiryDate, LocalDateTime createdAt,
                LocalDateTime updatedAt, List<Order> orders, List<Review> reviews, List<Payment> payments,
                SkinType skinType) {
        super();
        this.name = name;
        this.email = email;
        this.password = password;
        this.role = role;
        this.status = status;
        this.phone = phone;
        this.address = address;
        this.emailVerified = emailVerified;
        this.verificationToken = verificationToken;
        this.tokenExpiryDate = tokenExpiryDate;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
        this.orders = orders;
        this.reviews = reviews;
        this.payments = payments;
        this.skinType = skinType;
    }

    public SkinType getSkinType() {
        return skinType;
    }
    
    public void setSkinType(SkinType skinType) {
        this.skinType = skinType;
    }
    
    public boolean isEmailVerified() {
        return emailVerified;
    }
    
    public void setEmailVerified(boolean emailVerified) {
        this.emailVerified = emailVerified;
    }
    
    public String getVerificationToken() {
        return verificationToken;
    }
    
    public void setVerificationToken(String verificationToken) {
        this.verificationToken = verificationToken;
    }
    
    public LocalDateTime getTokenExpiryDate() {
        return tokenExpiryDate;
    }
    
    public void setTokenExpiryDate(LocalDateTime tokenExpiryDate) {
        this.tokenExpiryDate = tokenExpiryDate;
    }
    
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }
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
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
    public List<Order> getOrders() { return orders; }
    public void setOrders(List<Order> orders) { this.orders = orders; }
    public List<Review> getReviews() { return reviews; }
    public void setReviews(List<Review> reviews) { this.reviews = reviews; }
    public List<Payment> getPayments() { return payments; }
    public void setPayments(List<Payment> payments) { this.payments = payments; }
}