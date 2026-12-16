package com.scentstories.api.exception;

import org.springframework.http.HttpStatus;

/**
 * Thrown by the services when a request breaks a rule.
 * The GlobalExceptionHandler turns it into a JSON error with the right HTTP status.
 */
public class ApiException extends RuntimeException {

    private final HttpStatus status;

    public ApiException(HttpStatus status, String message) {
        super(message);
        this.status = status;
    }

    public HttpStatus getStatus() { return status; }

    // 404 - the record does not exist
    public static ApiException notFound(String message) {
        return new ApiException(HttpStatus.NOT_FOUND, message);
    }

    // 400 - a business rule failed
    public static ApiException badRequest(String message) {
        return new ApiException(HttpStatus.BAD_REQUEST, message);
    }

    // 409 - duplicate (e.g. email or name already used)
    public static ApiException conflict(String message) {
        return new ApiException(HttpStatus.CONFLICT, message);
    }

    // 401 - wrong email or password
    public static ApiException unauthorized(String message) {
        return new ApiException(HttpStatus.UNAUTHORIZED, message);
    }
}
