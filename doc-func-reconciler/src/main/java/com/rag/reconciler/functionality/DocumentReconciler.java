package com.rag.reconciler.functionality;

import com.microsoft.azure.functions.ExecutionContext;
import com.microsoft.azure.functions.annotation.FunctionName;
import com.microsoft.azure.functions.annotation.TimerTrigger;
import com.rag.reconciler.configuration.db.DatabaseConfig;
import com.rag.reconciler.configuration.grid.EventGridConfig;
import com.rag.reconciler.dao.DocumentSourceDao;
import com.rag.reconciler.dao.impl.JdbcDocumentSourceDao;
import com.rag.reconciler.messaging.DocumentEventPublisher;
import com.rag.reconciler.model.Document;
import lombok.RequiredArgsConstructor;

import java.util.List;

@RequiredArgsConstructor
public class DocumentReconciler {

    private final DocumentSourceDao documentSourceDao;
    private final DocumentEventPublisher documentEventPublisher;

    public DocumentReconciler() {
        this(new JdbcDocumentSourceDao(DatabaseConfig.jdbcClient()), new DocumentEventPublisher(EventGridConfig.eventGridClient()));
    }

    @FunctionName("document-reconciler")
    public void run(@TimerTrigger(name = "timer", schedule = "0 */10 * * * *") String timer, ExecutionContext context) {

        context.getLogger().info("Reconciler started");

        List<Document> failed = documentSourceDao.updateStuckDocuments();

        if (failed.isEmpty()) return;

        context.getLogger().info("Marked as FAILED: " + failed.size());
        documentEventPublisher.documentsFailed(failed);
    }
}
