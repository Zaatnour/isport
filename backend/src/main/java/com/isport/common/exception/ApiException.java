package com.isport.common.exception;

import org.springframework.http.HttpStatus;

import java.util.Map;

/**
 * Erreur métier renvoyée au frontend : un statut HTTP et un corps JSON.
 * Ex. : throw new ApiException(HttpStatus.CONFLICT, "EMAIL_ALREADY_USED")  ->  409 { "code": "EMAIL_ALREADY_USED" }
 */
public class ApiException extends RuntimeException {

    private final HttpStatus status;
    private final Map<String, ?> body;

    public ApiException(HttpStatus status, String code) {
        super(code);
        this.status = status;
        this.body = Map.of("code", code);
    }

    public ApiException(HttpStatus status, Map<String, ?> body) {
        super(body.toString());
        this.status = status;
        this.body = body;
    }

    public HttpStatus getStatus() {
        return status;
    }

    public Map<String, ?> getBody() {
        return body;
    }
}
