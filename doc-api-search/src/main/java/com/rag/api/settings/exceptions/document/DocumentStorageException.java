package com.rag.api.settings.exceptions.document;

import com.rag.api.settings.BusinessErrorCodes;

public class DocumentStorageException extends DocumentException {

    public DocumentStorageException(String message, Throwable throwable) {
        super(BusinessErrorCodes.DOCUMENT_STORAGE_FAILED, message, throwable);
    }
}
