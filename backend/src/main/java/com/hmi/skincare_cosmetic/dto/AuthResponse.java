package com.hmi.skincare_cosmetic.dto;

public class AuthResponse {
    private String token;
    private String email;
    private String name;
    private String role;
    private Long id;
    
    public AuthResponse() {}
    
    public AuthResponse(String token, String email, String name, String role, Long id) {
        this.token = token;
        this.email = email;
        this.name = name;
        this.role = role;
        this.id = id;
    }
    
    
    public String getToken() { return token; }
    public String getEmail() { return email; }
    public String getName() { return name; }
    public String getRole() { return role; }
    public Long getId() { return id; }
    
    
    public void setToken(String token) { this.token = token; }
    public void setEmail(String email) { this.email = email; }
    public void setName(String name) { this.name = name; }
    public void setRole(String role) { this.role = role; }
    public void setId(Long id) { this.id = id; }
}