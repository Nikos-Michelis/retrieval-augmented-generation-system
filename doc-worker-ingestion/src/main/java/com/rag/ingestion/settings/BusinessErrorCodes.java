package com.rag.ingestion.settings;
import lombok.Getter;

/**
 * 1XX for general errors.
 * 3XX for authentication errors.
 * 4XX for account-related errors.
 */
@Getter
public enum BusinessErrorCodes {
    NO_CODE(0, "No code"),

    INVALID_REQUEST_PARAM(101, "Invalid request parameter value."),
    ENTITY_CONFLICT(102, "Entity has already been added to your list."),
    ENTITY_NOT_FOUND(103, "Entity Not Found."),
    INVALID_HEADERS(104, "Entity Not Found."),
    UNAVAILABLE_REMOTE_API(105, "Failed to call remote service."),
    ERROR_REMOTE_API(106, "Remote API returned an error."),

    RATE_LIMIT_EXCEED(301, "You have exceed the maximum number of allowed requests. Please try again later."),

    ACCESS_DENIED(401, "You don't have the permission to perform this action."),
    ;

    private final int code;
    private final String description;

    BusinessErrorCodes(int code, String description) {
        this.code = code;
        this.description = description;
    }
}