package com.rag.api.service.impl;

import com.rag.api.service.SearchService;
import java.util.List;
import java.util.Optional;

import com.rag.api.client.EmbeddingClient;
import com.rag.api.model.SearchHit;
import com.rag.api.repository.SearchRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
@Slf4j
public class SearchServiceImpl implements SearchService {

    private final EmbeddingClient embeddings;
    private final SearchRepository searchRepository;
    private final boolean keywordsOnly;

    public SearchServiceImpl(
            EmbeddingClient embeddings,
            SearchRepository searchRepository,
            @Value("${azure.openai.endpoint}") String openAiEndpoint
    ) {
        this.embeddings = embeddings;
        this.searchRepository = searchRepository;
        this.keywordsOnly = openAiEndpoint.isBlank();
    }

    @Override
    public List<SearchHit> search(String question) {
        if (question.isBlank() || question.length() > 500) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "q must have 1 to 500 characters");
        }
        return embed(question)
                .map(embedding -> searchRepository.hybridSearch(question, embedding))
                .orElseGet(() -> searchRepository.fullTextSearch(question));
    }

    private Optional<List<Float>> embed(String question) {
        if (keywordsOnly) return Optional.empty();
        try {
            return Optional.of(embeddings.embed(List.of(question)).getFirst());
        } catch (RuntimeException e) {
            log.warn("No embedding for the question, using full-text search only", e);
            return Optional.empty();
        }
    }
}
