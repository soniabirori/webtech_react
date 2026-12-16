package com.scentstories.api.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.scentstories.api.dto.LoginRequest;
import com.scentstories.api.dto.RegisterRequest;
import com.scentstories.api.model.Customer;
import com.scentstories.api.service.CustomerService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final CustomerService customerService;

    public AuthController(CustomerService customerService) {
        this.customerService = customerService;
    }

    // POST /api/auth/register  ->  201 Created + the new account (without password)
    @PostMapping("/register")
    public ResponseEntity<Customer> register(@Valid @RequestBody RegisterRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(customerService.register(request));
    }

    // POST /api/auth/login  ->  200 OK + the account, or 401 if the email/password is wrong
    @PostMapping("/login")
    public Customer login(@Valid @RequestBody LoginRequest request) {
        return customerService.login(request);
    }
}
