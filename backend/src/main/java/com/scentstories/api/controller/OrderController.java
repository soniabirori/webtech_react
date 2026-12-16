package com.scentstories.api.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.scentstories.api.dto.OrderRequest;
import com.scentstories.api.dto.StatusUpdateRequest;
import com.scentstories.api.model.CustomerOrder;
import com.scentstories.api.service.OrderService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    // GET /api/orders   or   /api/orders?customerId=3
    @GetMapping
    public List<CustomerOrder> getAll(@RequestParam(required = false) Long customerId) {
        return orderService.findAll(customerId);
    }

    // GET /api/orders/1
    @GetMapping("/{id}")
    public CustomerOrder getOne(@PathVariable Long id) {
        return orderService.findById(id);
    }

    // POST /api/orders  ->  201 Created (checkout)
    @PostMapping
    public ResponseEntity<CustomerOrder> place(@Valid @RequestBody OrderRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(orderService.place(request));
    }

    // PUT /api/orders/1/status   body: { "status": "SHIPPED" }
    @PutMapping("/{id}/status")
    public CustomerOrder updateStatus(@PathVariable Long id, @Valid @RequestBody StatusUpdateRequest request) {
        return orderService.updateStatus(id, request.status());
    }

    // DELETE /api/orders/1  ->  204 No Content
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        orderService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
