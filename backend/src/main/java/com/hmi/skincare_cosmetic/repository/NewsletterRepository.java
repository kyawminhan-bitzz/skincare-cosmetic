package com.hmi.skincare_cosmetic.repository;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import com.hmi.skincare_cosmetic.entity.NewsletterSubscriber;

public interface NewsletterRepository extends JpaRepository<NewsletterSubscriber, Long> {
    Optional<NewsletterSubscriber> findByEmail(String email);
    boolean existsByEmail(String email);
    long countByStatus(String status);
}