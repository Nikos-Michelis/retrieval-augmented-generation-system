package com.rag.api.settings.exceptions.document;

import com.rag.api.settings.BusinessErrorCodes;
import lombok.Getter;

@Getter
public class DocumentException extends RuntimeException {
    private final BusinessErrorCodes errorCode;

    public DocumentException(BusinessErrorCodes errorCode, String message) {
        super(message);
        this.errorCode = errorCode;
    }

    public DocumentException(BusinessErrorCodes errorCode, String message, Throwable throwable) {
        super(message, throwable);
        this.errorCode = errorCode;
    }
}
