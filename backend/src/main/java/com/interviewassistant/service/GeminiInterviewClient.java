package com.interviewassistant.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.interviewassistant.config.GeminiProperties;
import com.interviewassistant.dto.AnswerEvaluation;
import com.interviewassistant.dto.GeneratedQuestion;
import com.interviewassistant.exception.AiServiceException;
import com.interviewassistant.model.Difficulty;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

import java.io.IOException;
import java.util.List;
import java.util.Map;

/**
 * Google Gemini REST client using the generateContent endpoint.
 */
@Component
public class GeminiInterviewClient implements AiInterviewClient {

    private final RestClient restClient;
    private final GeminiProperties properties;
    private final ObjectMapper objectMapper;

    public GeminiInterviewClient(
            RestClient.Builder restClientBuilder,
            GeminiProperties properties,
            ObjectMapper objectMapper
    ) {
        this.restClient = restClientBuilder
                .baseUrl(properties.getBaseUrl())
                .build();
        this.properties = properties;
        this.objectMapper = objectMapper;
    }

    @Override
    public List<GeneratedQuestion> generateQuestions(String topic, Difficulty difficulty, int count) {
        String prompt = """
                You are an experienced technical interviewer.
                Generate %d %s-level technical interview question(s) on the topic "%s".
                Return ONLY a JSON array of objects, where each object has:
                - "questionText": string (clear interview question)
                - "expectedConcepts": string (comma-separated key concepts a strong answer should cover)
                """.formatted(count, difficulty.name(), topic);

        String contentJson = callGemini(prompt);
        try {
            List<GeneratedQuestion> questions = objectMapper.readValue(
                    contentJson,
                    new TypeReference<>() {}
            );
            if (questions == null || questions.isEmpty()) {
                throw new AiServiceException("Google Gemini did not return any questions.", HttpStatus.BAD_GATEWAY);
            }
            return questions;
        } catch (IOException ex) {
            throw new AiServiceException("Failed to parse generated questions from Google Gemini.", HttpStatus.BAD_GATEWAY, ex);
        }
    }

    @Override
    public AnswerEvaluation evaluateAnswer(
            String topic,
            Difficulty difficulty,
            String questionText,
            String expectedConcepts,
            String userAnswer
    ) {
        String prompt = """
                You are an experienced technical interviewer evaluating a candidate's answer.
                Topic: %s
                Difficulty: %s
                Question: %s
                Expected Concepts: %s
                Candidate Answer: %s

                Return ONLY a JSON object with these fields:
                - "aiFeedback": string (concise overall feedback)
                - "strengths": string (what the candidate explained well)
                - "improvements": string (missing concepts or how to improve)
                - "score": integer from 0 to 10
                """.formatted(
                topic,
                difficulty.name(),
                questionText,
                expectedConcepts == null ? "General accuracy and clarity" : expectedConcepts,
                userAnswer
        );

        String contentJson = callGemini(prompt);
        try {
            AnswerEvaluation evaluation = objectMapper.readValue(contentJson, AnswerEvaluation.class);
            int clampedScore = Math.max(0, Math.min(10, evaluation.score()));
            return new AnswerEvaluation(
                    evaluation.aiFeedback(),
                    evaluation.strengths(),
                    evaluation.improvements(),
                    clampedScore
            );
        } catch (IOException ex) {
            throw new AiServiceException("Failed to parse answer evaluation from Google Gemini.", HttpStatus.BAD_GATEWAY, ex);
        }
    }

    private String callGemini(String prompt) {
        String apiKey = properties.getApiKey();
        if (apiKey == null || apiKey.isBlank()) {
            throw new AiServiceException(
                    "GEMINI_API_KEY environment variable is not configured.",
                    HttpStatus.SERVICE_UNAVAILABLE
            );
        }

        Map<String, Object> requestBody = Map.of(
                "contents", List.of(
                        Map.of("parts", List.of(Map.of("text", prompt)))
                ),
                "generationConfig", Map.of("responseMimeType", "application/json")
        );

        String rawResponse;
        try {
            rawResponse = restClient.post()
                    .uri("/models/{model}:generateContent", properties.getModel())
                    .header("x-goog-api-key", apiKey)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(requestBody)
                    .retrieve()
                    .body(String.class);
        } catch (RestClientException ex) {
            throw new AiServiceException("Error communicating with Google Gemini API.", HttpStatus.BAD_GATEWAY, ex);
        }

        return extractCandidateJson(rawResponse);
    }

    private String extractCandidateJson(String rawResponse) {
        if (rawResponse == null || rawResponse.isBlank()) {
            throw new AiServiceException("Empty response received from Google Gemini API.", HttpStatus.BAD_GATEWAY);
        }
        try {
            JsonNode root = objectMapper.readTree(rawResponse);
            JsonNode textNode = root.path("candidates")
                    .path(0)
                    .path("content")
                    .path("parts")
                    .path(0)
                    .path("text");
            if (textNode.isMissingNode() || textNode.asText().isBlank()) {
                throw new AiServiceException("Google Gemini response did not contain generated text.", HttpStatus.BAD_GATEWAY);
            }
            return stripMarkdownFence(textNode.asText());
        } catch (IOException ex) {
            throw new AiServiceException("Invalid JSON envelope returned by Google Gemini API.", HttpStatus.BAD_GATEWAY, ex);
        }
    }

    private String stripMarkdownFence(String text) {
        String trimmed = text.trim();
        if (trimmed.startsWith("```")) {
            int firstNewline = trimmed.indexOf('\n');
            int lastFence = trimmed.lastIndexOf("```");
            if (firstNewline > 0 && lastFence > firstNewline) {
                return trimmed.substring(firstNewline + 1, lastFence).trim();
            }
        }
        return trimmed;
    }
}
