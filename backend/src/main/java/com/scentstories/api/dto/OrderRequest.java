package com.scentstories.api.dto;

import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** The shopping bag sent at checkout. The total is calculated by the server, never trusted from the client. */
public record OrderRequest(
        @NotNull(message = "Customer is required")
        Long customerId,

        @NotBlank(message = "Shipping address is required")
        @Size(min = 5, max = 200, message = "Shipping address must be between 5 and 200 characters")
        String shippingAddress,

        @NotEmpty(message = "Your bag is empty")
        @Size(max = 20, message = "An order can have at most 20 different fragrances")
        List<@Valid @NotNull OrderItemRequest> items
) { }
