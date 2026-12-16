package com.scentstories.api.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.scentstories.api.dto.CustomerUpdateRequest;
import com.scentstories.api.model.Customer;
import com.scentstories.api.service.CustomerService;

import jakarta.validation.Valid;

// Customers are created through POST /api/auth/register
@RestController
@RequestMapping("/api/customers")
public class CustomerController {

    private final CustomerService customerService;

    public CustomerController(CustomerService customerService) {
        this.customerService = customerService;
    }

    // GET /api/customers
    @GetMapping
    public List<Customer> getAll() {
        return customerService.findAll();
    }

    // GET /api/customers/1
    @GetMapping("/{id}")
    public Customer getOne(@PathVariable Long id) {
        return customerService.findById(id);
    }

    // PUT /api/customers/1
    @PutMapping("/{id}")
    public Customer update(@PathVariable Long id, @Valid @RequestBody CustomerUpdateRequest request) {
        return customerService.update(id, request);
    }

    // DELETE /api/customers/1  ->  204 No Content
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        customerService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
