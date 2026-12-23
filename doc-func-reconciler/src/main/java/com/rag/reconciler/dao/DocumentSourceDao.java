package com.rag.reconciler.dao;

import com.rag.reconciler.model.Document;

import java.util.List;

public interface DocumentSourceDao {
    List<Document> updateStuckDocuments();
}
