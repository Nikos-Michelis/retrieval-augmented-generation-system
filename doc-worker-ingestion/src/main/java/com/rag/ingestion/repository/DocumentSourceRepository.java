package com.rag.ingestion.repository;

import com.rag.ingestion.model.Document;
import com.rag.ingestion.model.DocumentStatus;
import org.springframework.data.jdbc.repository.query.Modifying;
import org.springframework.data.jdbc.repository.query.Query;
import org.springframework.data.repository.CrudRepository;

import java.util.UUID;

public interface DocumentSourceRepository extends CrudRepository<Document, UUID> {

    @Query("SELECT status FROM document_source WHERE id = :id FOR UPDATE")
    DocumentStatus lockAndGetStatus(UUID id);

    @Modifying
    @Query("UPDATE document_source SET status = :status WHERE id = :id AND status <> 'READY'")
    void updateStatus(UUID id, DocumentStatus status);
}
