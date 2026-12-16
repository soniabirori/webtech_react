package com.scentstories.api.service;

import java.util.List;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.scentstories.api.dto.CustomerUpdateRequest;
import com.scentstories.api.dto.LoginRequest;
import com.scentstories.api.dto.RegisterRequest;
import com.scentstories.api.exception.ApiException;
import com.scentstories.api.model.Customer;
import com.scentstories.api.model.Role;
import com.scentstories.api.repository.CustomerRepository;
import com.scentstories.api.repository.OrderRepository;

@Service
public class CustomerService {

    private final CustomerRepository customerRepo;
    private final OrderRepository orderRepo;
    private final PasswordEncoder passwordEncoder;

    public CustomerService(CustomerRepository customerRepo, OrderRepository orderRepo,
                           PasswordEncoder passwordEncoder) {
        this.customerRepo = customerRepo;
        this.orderRepo = orderRepo;
        this.passwordEncoder = passwordEncoder;
    }

    // CREATE (sign up)
    @Transactional
    public Customer register(RegisterRequest request) {
        String email = request.email().trim().toLowerCase();
        // rule: one account per email
        if (customerRepo.existsByEmailIgnoreCase(email))
            throw ApiException.conflict("An account with this email already exists");

        Customer customer = new Customer(
                request.firstName().trim(),
                request.lastName().trim(),
                email,
                passwordEncoder.encode(request.password()),   // store only the hash
                Role.CUSTOMER);
        return customerRepo.save(customer);
    }

    // sign in: check the email and the password hash
    public Customer login(LoginRequest request) {
        Customer customer = customerRepo.findByEmailIgnoreCase(request.email().trim())
                .orElseThrow(() -> ApiException.unauthorized("Email or password is incorrect"));
        if (!passwordEncoder.matches(request.password(), customer.getPasswordHash()))
            throw ApiException.unauthorized("Email or password is incorrect");
        return customer;
    }

    // READ all
    public List<Customer> findAll() {
        return customerRepo.findAllByOrderByIdAsc();
    }

    // READ one
    public Customer findById(Long id) {
        return customerRepo.findById(id)
                .orElseThrow(() -> ApiException.notFound("Customer " + id + " does not exist"));
    }

    // UPDATE profile
    @Transactional
    public Customer update(Long id, CustomerUpdateRequest request) {
        Customer customer = findById(id);
        String email = request.email().trim().toLowerCase();

        // rule: another account cannot already use this email
        if (!customer.getEmail().equalsIgnoreCase(email) && customerRepo.existsByEmailIgnoreCase(email))
            throw ApiException.conflict("An account with this email already exists");

        customer.setFirstName(request.firstName().trim());
        customer.setLastName(request.lastName().trim());
        customer.setEmail(email);
        return customerRepo.save(customer);
    }

    // DELETE
    @Transactional
    public void delete(Long id) {
        Customer customer = findById(id);
        // rule: the admin account cannot be deleted
        if (customer.getRole() == Role.ADMIN)
            throw ApiException.badRequest("The admin account cannot be deleted");
        // rule: customers with order history are kept
        if (orderRepo.existsByCustomerId(id))
            throw ApiException.badRequest(customer.getFirstName()
                    + " has orders, so the account cannot be deleted");
        customerRepo.delete(customer);
    }
}
