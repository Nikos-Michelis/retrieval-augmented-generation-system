package com.rag.api.controller;

import java.util.List;

import com.rag.api.model.SearchHit;
import com.rag.api.service.SearchService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class SearchController {

    private final SearchService service;

    public SearchController(SearchService service) {
        this.service = service;
    }

    @GetMapping("/api/search")
    public List<SearchHit> search(@RequestParam("q") String question) {
        return service.search(question);
    }
}
