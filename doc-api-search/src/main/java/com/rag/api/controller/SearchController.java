package com.rag.api.controller;

import java.util.List;

import com.rag.api.dto.InferenceResponse;
import com.rag.api.dto.ModelQuestion;
import com.rag.api.model.SearchHit;
import com.rag.api.service.AnswerService;
import com.rag.api.service.SearchService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
@RequestMapping("/search")
public class SearchController {

    private final SearchService searchService;
    private final AnswerService answerService;

    @GetMapping("/passages")
    public List<SearchHit> findPassages(@RequestParam("q") String question) {
        return searchService.search(question);
    }

    @PostMapping("/answers")
    public InferenceResponse createAnswer(@Valid @RequestBody ModelQuestion request) {
        return answerService.answer(request.question());
    }
}
