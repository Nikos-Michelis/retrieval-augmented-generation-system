package com.rag.api.dto;


import java.util.List;

public record InferenceRequest(String question, List<Passage> passages){}
