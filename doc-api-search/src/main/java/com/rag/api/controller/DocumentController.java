package com.rag.api.controller;

import java.net.URI;
import java.util.List;
import java.util.UUID;

import com.rag.api.model.Document;
import com.rag.api.model.DocumentStatus;
import com.rag.api.model.UploadAccepted;
import com.rag.api.service.DocumentService;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/documents")
public class DocumentController {

    private final DocumentService service;

    public DocumentController(DocumentService service) {
        this.service = service;
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<UploadAccepted> upload(@RequestParam("file") MultipartFile file) {
        UUID id = service.upload(file);
        return ResponseEntity.accepted()
                .location(URI.create("/api/documents/" + id))
                .body(new UploadAccepted(id, file.getName(), DocumentStatus.PENDING));
    }

    @GetMapping
    public List<Document> list() {
        return service.findLatest();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Document> get(@PathVariable UUID id) {
        return ResponseEntity.of(service.findById(id));
    }
}
