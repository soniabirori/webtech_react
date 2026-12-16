package com.scentstories.api.service;

import java.math.BigDecimal;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.scentstories.api.dto.OrderItemRequest;
import com.scentstories.api.dto.OrderRequest;
import com.scentstories.api.exception.ApiException;
import com.scentstories.api.model.Customer;
import com.scentstories.api.model.CustomerOrder;
import com.scentstories.api.model.Fragrance;
import com.scentstories.api.model.OrderItem;
import com.scentstories.api.model.OrderStatus;
import com.scentstories.api.repository.FragranceRepository;
import com.scentstories.api.repository.OrderRepository;

@Service
public class OrderService {

    private final OrderRepository orderRepo;
    private final FragranceRepository fragranceRepo;
    private final FragranceService fragranceService;
    private final CustomerService customerService;

    public OrderService(OrderRepository orderRepo, FragranceRepository fragranceRepo,
                        FragranceService fragranceService, CustomerService customerService) {
        this.orderRepo = orderRepo;
        this.fragranceRepo = fragranceRepo;
        this.fragranceService = fragranceService;
        this.customerService = customerService;
    }

    // READ all (admin) or only one customer's orders
    public List<CustomerOrder> findAll(Long customerId) {
        if (customerId != null) {
            customerService.findById(customerId);   // 404 if the customer does not exist
            return orderRepo.findByCustomerIdOrderByCreatedAtDesc(customerId);
        }
        return orderRepo.findAllByOrderByCreatedAtDesc();
    }

    // READ one
    public CustomerOrder findById(Long id) {
        return orderRepo.findById(id)
                .orElseThrow(() -> ApiException.notFound("Order " + id + " does not exist"));
    }

    // CREATE (checkout). @Transactional: if one item fails, nothing is saved and no stock changes.
    @Transactional
    public CustomerOrder place(OrderRequest request) {
        Customer customer = customerService.findById(request.customerId());

        // add up quantities if the same fragrance appears twice in the bag
        Map<Long, Integer> quantities = new LinkedHashMap<>();
        for (OrderItemRequest item : request.items())
            quantities.merge(item.fragranceId(), item.quantity(), Integer::sum);

        CustomerOrder order = new CustomerOrder();
        order.setCustomer(customer);
        order.setShippingAddress(request.shippingAddress().trim());
        BigDecimal total = BigDecimal.ZERO;

        for (Map.Entry<Long, Integer> entry : quantities.entrySet()) {
            Fragrance fragrance = fragranceService.findById(entry.getKey());
            int quantity = entry.getValue();

            // rule: at most 10 of one fragrance per order
            if (quantity > 10)
                throw ApiException.badRequest("You can order at most 10 of " + fragrance.getName());
            // rule: enough stock must be available
            if (fragrance.getStock() < quantity)
                throw ApiException.badRequest(fragrance.getStock() == 0
                        ? fragrance.getName() + " is out of stock"
                        : "Only " + fragrance.getStock() + " of " + fragrance.getName() + " left in stock");

            fragrance.setStock(fragrance.getStock() - quantity);
            fragranceRepo.save(fragrance);

            // the price is taken from the database, not from the client
            order.addItem(new OrderItem(fragrance, quantity, fragrance.getPrice()));
            total = total.add(fragrance.getPrice().multiply(BigDecimal.valueOf(quantity)));
        }

        order.setTotal(total);
        return orderRepo.save(order);
    }

    // UPDATE the status (admin moves it along, or the customer cancels)
    @Transactional
    public CustomerOrder updateStatus(Long id, OrderStatus newStatus) {
        CustomerOrder order = findById(id);
        OrderStatus current = order.getStatus();

        if (current == newStatus)
            return order;
        // rule: a cancelled order is final
        if (current == OrderStatus.CANCELLED)
            throw ApiException.badRequest("This order was cancelled and cannot be changed");
        // rule: shipped or delivered orders cannot be cancelled
        if (newStatus == OrderStatus.CANCELLED
                && (current == OrderStatus.SHIPPED || current == OrderStatus.DELIVERED))
            throw ApiException.badRequest("This order has already been " + current.name().toLowerCase()
                    + " and cannot be cancelled");

        // cancelling puts the bottles back in stock
        if (newStatus == OrderStatus.CANCELLED)
            restoreStock(order);

        order.setStatus(newStatus);
        return orderRepo.save(order);
    }

    // DELETE
    @Transactional
    public void delete(Long id) {
        CustomerOrder order = findById(id);
        // rule: only finished orders can be removed, so active orders are never lost
        if (order.getStatus() != OrderStatus.CANCELLED && order.getStatus() != OrderStatus.DELIVERED)
            throw ApiException.badRequest("Only cancelled or delivered orders can be deleted");
        orderRepo.delete(order);
    }

    private void restoreStock(CustomerOrder order) {
        for (OrderItem item : order.getItems()) {
            Fragrance fragrance = item.getFragrance();
            fragrance.setStock(fragrance.getStock() + item.getQuantity());
            fragranceRepo.save(fragrance);
        }
    }
}
