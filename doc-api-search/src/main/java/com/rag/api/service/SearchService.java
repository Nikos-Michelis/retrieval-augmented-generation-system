package com.rag.api.service;

import java.util.List;

import com.rag.api.model.SearchHit;

public interface SearchService {

    List<SearchHit> search(String question);
}
