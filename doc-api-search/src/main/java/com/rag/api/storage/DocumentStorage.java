package com.rag.api.storage;

import java.io.IOException;
import java.util.UUID;

import org.springframework.web.multipart.MultipartFile;

public interface DocumentStorage {

    void save(UUID id, MultipartFile file) throws IOException;
}
