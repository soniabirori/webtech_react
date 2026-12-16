package com.scentstories.api.dto;

import com.scentstories.api.model.OrderStatus;

import jakarta.validation.constraints.NotNull;

public record StatusUpdateRequest(
        @NotNull(message = "Status is required")
        OrderStatus status
) { }
