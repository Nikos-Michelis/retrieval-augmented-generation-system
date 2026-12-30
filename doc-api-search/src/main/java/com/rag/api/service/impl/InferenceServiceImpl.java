package com.rag.api.service.impl;

import com.rag.api.dto.InferenceRequest;
import com.rag.api.dto.InferenceResponse;
import com.rag.api.dto.Passage;
import com.rag.api.model.SearchHit;
import com.rag.api.service.InferenceService;
import lombok.Builder;
import lombok.RequiredArgsConstructor;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.stereotype.Service;
import tools.jackson.databind.json.JsonMapper;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
@Builder
public class InferenceServiceImpl implements InferenceService {

    private final ChatClient chatClient;
    private final JsonMapper jsonMapper;

    @Override
    public InferenceResponse generate(String question, List<SearchHit> hits) {
        List<Passage> passages = new ArrayList<>();

        for (SearchHit hit : hits) {
            passages.add(new Passage(passages.size() + 1, hit.fileName(), hit.section(), hit.content()));
        }

        String json = jsonMapper.writeValueAsString(new InferenceRequest(question, passages));

        return chatClient.prompt()
                .user(json)
                .call()
                .entity(InferenceResponse.class, ChatClient.EntityParamSpec::useProviderStructuredOutput);
    }

}
