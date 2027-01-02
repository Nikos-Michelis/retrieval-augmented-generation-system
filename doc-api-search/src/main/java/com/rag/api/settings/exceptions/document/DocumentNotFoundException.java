package com.rag.api.settings.exceptions.document;

import com.rag.api.settings.BusinessErrorCodes;

public class DocumentNotFoundException extends DocumentException {

    public DocumentNotFoundException(String message) {
        super(BusinessErrorCodes.ENTITY_NOT_FOUND, message);
    }
}
