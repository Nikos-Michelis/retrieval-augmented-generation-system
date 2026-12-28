package com.rag.api.settings.exceptions.document;

import com.rag.api.settings.BusinessErrorCodes;

public class DocumentValidationException extends DocumentException {

    public DocumentValidationException(String message) {
        super(BusinessErrorCodes.INVALID_DOCUMENT, message);
    }

    public DocumentValidationException(String message, Throwable throwable) {
        super(BusinessErrorCodes.INVALID_DOCUMENT, message, throwable);
    }
}