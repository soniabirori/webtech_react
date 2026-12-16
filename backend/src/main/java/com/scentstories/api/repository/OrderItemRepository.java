package com.scentstories.api.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.scentstories.api.model.OrderItem;

@Repository
public interface OrderItemRepository extends JpaRepository<OrderItem, Long> {

    // has this fragrance ever been ordered?
    boolean existsByFragranceId(Long fragranceId);
}
