package com.rag.api.service.impl;

import com.rag.api.service.EmbeddingService;
import com.rag.api.service.SearchService;
import java.util.List;
import java.util.Optional;

import com.rag.api.model.SearchHit;
import com.rag.api.repository.SearchRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
@Slf4j
@RequiredArgsConstructor
public class SearchServiceImpl implements SearchService {

    private final SearchRepository searchRepository;
    private final EmbeddingService embeddingService;

    @Override
    public List<SearchHit> search(String question) {
        if (question.isBlank() || question.length() > 500) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "q must have 1 to 500 characters");
        }

        Optional<float[]> vector = embeddingService.embed(question);

        if (vector.isPresent()) {
            return searchRepository.hybridSearch(question, vector.get());
        }

        log.warn("No embedding for the question, using full-text search only");
        return searchRepository.fullTextSearch(question);
    }
}
