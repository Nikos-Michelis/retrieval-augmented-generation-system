package com.rag.api.service.impl;

import com.rag.api.service.SearchService;
import java.util.List;

import com.rag.api.client.EmbeddingClient;
import com.rag.api.model.SearchHit;
import com.rag.api.repository.SearchRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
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
        List<Float> embedding = keywordsOnly ? null : embeddings.embed(List.of(question)).getFirst();
        return searchRepository.search(question, embedding);
    }
}
