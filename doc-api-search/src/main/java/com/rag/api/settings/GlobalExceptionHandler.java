package com.rag.api.settings;

import com.azure.core.exception.ResourceNotFoundException;
import com.rag.api.settings.exceptions.auth.RateLimitException;
import com.rag.api.settings.exceptions.common.ConflictException;
import com.rag.api.settings.exceptions.common.RemoteServiceUnavailableException;
import com.rag.api.settings.exceptions.document.DocumentException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.servlet.resource.NoResourceFoundException;

import java.util.HashSet;
import java.util.Map;
import java.util.Set;

import static com.rag.api.settings.BusinessErrorCodes.*;
import static org.springframework.http.HttpStatus.*;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(ConflictException.class)
    public ResponseEntity<ExceptionResponse> handleException(ConflictException exp) {
        return ResponseEntity
                .status(CONFLICT)
                .body(ExceptionResponse.builder()
                        .businessErrorCode(ENTITY_CONFLICT.getCode())
                        .businessErrorDescription(ENTITY_CONFLICT.getDescription())
                        .error(exp.getMessage())
                        .build()
                );
    }

    @ExceptionHandler(NumberFormatException.class)
    public ResponseEntity<ExceptionResponse> handleException(NumberFormatException exp) {
        return ResponseEntity
                .status(BAD_REQUEST)
                .body(ExceptionResponse.builder()
                        .businessErrorCode(INVALID_REQUEST_PARAM.getCode())
                        .businessErrorDescription(INVALID_REQUEST_PARAM.getDescription())
                        .error(exp.getMessage())
                        .build()
                );
    }

    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<ExceptionResponse> handleException(ResourceNotFoundException exp) {
        return ResponseEntity
                .status(NOT_FOUND)
                .body(ExceptionResponse.builder()
                        .businessErrorCode(ENTITY_NOT_FOUND.getCode())
                        .businessErrorDescription(ENTITY_NOT_FOUND.getDescription())
                        .error(exp.getMessage())
                        .build()
                );
    }

    @ExceptionHandler(NoResourceFoundException.class)
    public ResponseEntity<ExceptionResponse> handleException(NoResourceFoundException exp) {
        return ResponseEntity
                .status(NOT_FOUND)
                .body(ExceptionResponse.builder()
                        .businessErrorCode(ENTITY_NOT_FOUND.getCode())
                        .businessErrorDescription(ENTITY_NOT_FOUND.getDescription())
                        .error(exp.getMessage())
                        .build()
                );
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ExceptionResponse> handleMethodArgumentNotValidException(MethodArgumentNotValidException exp) {
        Set<Map<String, Object>> errors = new HashSet<>();
        exp.getBindingResult().getAllErrors()
                .forEach(error -> {
                    var fieldName = ((FieldError) error).getField();
                    var errorMessage = error.getDefaultMessage();
                    Map<String, Object> map = Map.of(fieldName, errorMessage);
                    errors.add(map);
                });

        return ResponseEntity
                .status(BAD_REQUEST)
                .body(ExceptionResponse.builder()
                        .validationErrors(errors)
                        .build()
                );
    }

    /*@ExceptionHandler(MessagingException.class)
    public ResponseEntity<ExceptionResponse> handleException(MessagingException exp) {
        return ResponseEntity
                .status(INTERNAL_SERVER_ERROR)
                .body(ExceptionResponse.builder()
                        .error(exp.getMessage())
                        .build()
                );
    }*/

    /*@ExceptionHandler(InvalidHeadersException.class)
    public ResponseEntity<ExceptionResponse> handleException(InvalidHeadersException exp) {
        return ResponseEntity
                .status(BAD_REQUEST)
                .body(ExceptionResponse.builder()
                        .businessErrorCode(INVALID_HEADERS.getCode())
                        .businessErrorDescription(INVALID_HEADERS.getDescription())
                        .error(exp.getMessage())
                        .build()
                );
    }*/

    @ExceptionHandler(RateLimitException.class)
    public ResponseEntity<ExceptionResponse> handleException(RateLimitException exp) {
        return ResponseEntity
                .status(TOO_MANY_REQUESTS)
                .body(ExceptionResponse.builder()
                        .businessErrorCode(RATE_LIMIT_EXCEED.getCode())
                        .businessErrorDescription(RATE_LIMIT_EXCEED.getDescription())
                        .delay(exp.getDelay())
                        .error(exp.getMessage())
                        .build()
                );
    }

    @ExceptionHandler(RemoteServiceUnavailableException.class)
    public ResponseEntity<ExceptionResponse> handleException(RemoteServiceUnavailableException exp) {
        return ResponseEntity
                .status(SERVICE_UNAVAILABLE)
                .body(ExceptionResponse.builder()
                        .businessErrorCode(UNAVAILABLE_REMOTE_API.getCode())
                        .businessErrorDescription(UNAVAILABLE_REMOTE_API.getDescription())
                        .error(exp.getMessage())
                        .build()
                );
    }

    @ExceptionHandler(DocumentException.class)
    public ResponseEntity<ExceptionResponse> handleException(DocumentException exp) {
        return ResponseEntity
                .status(exp.getErrorCode().getHttpStatus())
                .body(ExceptionResponse.builder()
                        .businessErrorCode(exp.getErrorCode().getCode())
                        .businessErrorDescription(exp.getErrorCode().getDescription())
                        .error(exp.getMessage())
                        .build()
                );
    }

    @ExceptionHandler(RuntimeException.class)
    public ResponseEntity<ExceptionResponse> handleException(RuntimeException exp) {
        exp.printStackTrace();
        return ResponseEntity
                .status(INTERNAL_SERVER_ERROR)
                .body(ExceptionResponse.builder()
                        .businessErrorCode(INTERNAL_ERROR.getCode())
                        .businessErrorDescription(INTERNAL_ERROR.getDescription())
                        .error(exp.getMessage())
                        .build()
                );
    }
}
