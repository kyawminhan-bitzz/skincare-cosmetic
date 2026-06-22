package com.hmi.skincare_cosmetic.dto;

import com.hmi.skincare_cosmetic.entity.Review;

public class ReviewResponseDTO {
    private Long id;
    private Integer rating;
    private String comment;
    private String createdAt;
    private String productName;
    private Long productId;
    private String userName;
    private Long userId;
    
    public ReviewResponseDTO(Review review) {
        this.id = review.getId();
        this.rating = review.getRating();
        this.comment = review.getComment();
        this.createdAt = review.getCreatedAt().toString();
        this.productName = review.getProduct() != null ? review.getProduct().getName() : null;
        this.productId = review.getProduct() != null ? review.getProduct().getId() : null;
        this.userName = review.getUser() != null ? review.getUser().getName() : null;
        this.userId = review.getUser() != null ? review.getUser().getId() : null;
    }
    
    public Long getId() { return id; }
    public Integer getRating() { return rating; }
    public String getComment() { return comment; }
    public String getCreatedAt() { return createdAt; }
    public String getProductName() { return productName; }
    public Long getProductId() { return productId; }
    public String getUserName() { return userName; }
    public Long getUserId() { return userId; }
}