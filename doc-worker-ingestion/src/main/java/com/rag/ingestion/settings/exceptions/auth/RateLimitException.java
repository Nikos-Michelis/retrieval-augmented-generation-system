package com.rag.ingestion.settings.exceptions.auth;

import lombok.Getter;

@Getter
public class RateLimitException extends RuntimeException{
    private final Long delay;
    public RateLimitException(String message) {
        super(message);
        this.delay = null;
    }
    public RateLimitException(String message, Long delay) {
        super(message);
        this.delay = delay;
    }
}
