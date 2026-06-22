package com.hmi.skincare_cosmetic.repository;

import com.hmi.skincare_cosmetic.entity.NotificationHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

public interface NotificationHistoryRepository extends JpaRepository<NotificationHistory, Long> {
    
    List<NotificationHistory> findAllByOrderByCreatedAtDesc();
    
    List<NotificationHistory> findByIsReadFalseOrderByCreatedAtDesc();
    
    long countByIsReadFalse();
    
    @Modifying
    @Transactional
    @Query("UPDATE NotificationHistory n SET n.isRead = true WHERE n.isRead = false")
    void markAllAsRead();
}