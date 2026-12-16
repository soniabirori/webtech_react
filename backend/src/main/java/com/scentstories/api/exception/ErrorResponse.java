package com.scentstories.api.exception;

import java.time.LocalDateTime;
import java.util.Map;

/**
 * The JSON body of every error, for example:
 * { "status": 400, "message": "Please fix the highlighted fields", "errors": { "price": "Price must be at least 1.00" } }
 */
public record ErrorResponse(LocalDateTime timestamp, int status, String message, Map<String, String> errors) {

    public static ErrorResponse of(int status, String message) {
        return new ErrorResponse(LocalDateTime.now(), status, message, Map.of());
    }

    public static ErrorResponse of(int status, String message, Map<String, String> errors) {
        return new ErrorResponse(LocalDateTime.now(), status, message, errors);
    }
}
