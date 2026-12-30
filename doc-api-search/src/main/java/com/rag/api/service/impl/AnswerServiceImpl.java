package com.rag.api.service.impl;

import com.rag.api.dto.InferenceResponse;
import com.rag.api.model.SearchHit;
import com.rag.api.service.AnswerService;
import com.rag.api.service.InferenceService;
import com.rag.api.service.SearchService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class AnswerServiceImpl implements AnswerService {

    private final SearchService searchService;
    private final InferenceService inferenceService;

    @Override
    public InferenceResponse answer(String question) {
        List<SearchHit> hits = searchService.search(question);
        InferenceResponse result = inferenceService.generate(question, hits);
        return new InferenceResponse(result.answer(), result.sources(), hits);
    }
}