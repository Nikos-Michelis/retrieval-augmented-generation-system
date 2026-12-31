package com.rag.api.service;

import com.rag.api.dto.InferenceResponse;
import com.rag.api.model.SearchHit;

import java.util.List;

public interface InferenceService {
    InferenceResponse generate(String question, List<SearchHit> hits);
}
