package com.rag.api.dto;

import com.rag.api.model.SearchHit;

import java.util.List;

public record InferenceResponse (String answer, List<Integer> sources, List<SearchHit> passages){}
