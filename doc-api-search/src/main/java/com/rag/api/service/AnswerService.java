package com.rag.api.service;

import com.rag.api.dto.InferenceResponse;

public interface AnswerService {
    InferenceResponse answer(String question);
}
