package com.rag.api.settings.exceptions.document;

import lombok.AllArgsConstructor;
import lombok.Getter;
import org.springframework.http.HttpStatus;

@Getter
public class DocumentException extends RuntimeException {
    private final HttpStatus status;
    private final String title;
    private Throwable throwable;

    public DocumentException(String title, String message, HttpStatus status) {
        super(message);
        this.status = status;
        this.title = title;
    }

    public DocumentException(String title, String message, Throwable throwable, HttpStatus status) {
        super(message);
        this.status = status;
        this.title = title;
        this.throwable = throwable;
    }
}