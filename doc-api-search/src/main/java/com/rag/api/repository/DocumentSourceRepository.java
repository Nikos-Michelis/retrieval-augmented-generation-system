package com.rag.api.repository;

import com.rag.api.model.Document;
import com.rag.api.model.DocumentStatus;
import org.springframework.data.jdbc.repository.query.Modifying;
import org.springframework.data.jdbc.repository.query.Query;
import org.springframework.data.repository.CrudRepository;

import java.util.List;
import java.util.UUID;

public interface DocumentSourceRepository extends CrudRepository<Document, UUID> {

    @Modifying
    @Query("INSERT INTO document_source (id, file_name, size_bytes) VALUES (:id, :fileName, :sizeBytes)")
    void insertPending(UUID id, String fileName, long sizeBytes);

    @Modifying
    @Query("UPDATE document_source SET status = :status WHERE id = :id AND status <> 'READY'")
    void updateStatus(UUID id, DocumentStatus status);

    List<Document> findTop50ByOrderByCreatedAtDesc();
}
