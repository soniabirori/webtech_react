package com.scentstories.api.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.scentstories.api.model.CustomerOrder;

@Repository
public interface OrderRepository extends JpaRepository<CustomerOrder, Long> {

    // newest orders first
    List<CustomerOrder> findAllByOrderByCreatedAtDesc();

    // all orders of one customer, newest first
    List<CustomerOrder> findByCustomerIdOrderByCreatedAtDesc(Long customerId);

    // does this customer have any order history?
    boolean existsByCustomerId(Long customerId);
}
