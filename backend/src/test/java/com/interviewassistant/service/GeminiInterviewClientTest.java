package com.interviewassistant.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.interviewassistant.config.GeminiProperties;
import com.interviewassistant.dto.AnswerEvaluation;
import com.interviewassistant.dto.GeneratedQuestion;
import com.interviewassistant.exception.AiServiceException;
import com.interviewassistant.model.Difficulty;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.header;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.method;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

class GeminiInterviewClientTest {

    private GeminiProperties properties;
    private MockRestServiceServer mockServer;
    private GeminiInterviewClient client;

    @BeforeEach
    void setUp() {
        properties = new GeminiProperties();
        properties.setApiKey("test-api-key");
        properties.setModel("gemini-2.5-flash");
        properties.setBaseUrl("https://generativelanguage.googleapis.com/v1beta");

        RestClient.Builder builder = RestClient.builder();
        mockServer = MockRestServiceServer.bindTo(builder).build();
        client = new GeminiInterviewClient(builder, properties, new ObjectMapper());
    }

    @Test
    void generateQuestionsCallsGeminiAndParsesJsonArray() {
        String geminiEnvelope = """
                {
                  "candidates": [
                    {
                      "content": {
                        "parts": [
                          {
                            "text": "[{\\"questionText\\":\\"Explain JVM memory areas.\\",\\"expectedConcepts\\":\\"Heap, Stack, Metaspace\\"}]"
                          }
                        ]
                      }
                    }
                  ]
                }
                """;

        mockServer.expect(requestTo("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent"))
                .andExpect(method(HttpMethod.POST))
                .andExpect(header("x-goog-api-key", "test-api-key"))
                .andRespond(withSuccess(geminiEnvelope, MediaType.APPLICATION_JSON));

        List<GeneratedQuestion> result = client.generateQuestions("Java", Difficulty.MEDIUM, 1);

        assertThat(result).hasSize(1);
        assertThat(result.get(0).questionText()).isEqualTo("Explain JVM memory areas.");
        assertThat(result.get(0).expectedConcepts()).isEqualTo("Heap, Stack, Metaspace");
        mockServer.verify();
    }

    @Test
    void evaluateAnswerStripsMarkdownFenceAndClampsScore() {
        String geminiEnvelope = """
                {
                  "candidates": [
                    {
                      "content": {
                        "parts": [
                          {
                            "text": "```json\\n{\\"aiFeedback\\":\\"Strong answer.\\",\\"strengths\\":\\"Clear explanation\\",\\"improvements\\":\\"Add GC example\\",\\"score\\":15}\\n```"
                          }
                        ]
                      }
                    }
                  ]
                }
                """;

        mockServer.expect(requestTo("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent"))
                .andExpect(method(HttpMethod.POST))
                .andRespond(withSuccess(geminiEnvelope, MediaType.APPLICATION_JSON));

        AnswerEvaluation evaluation = client.evaluateAnswer(
                "Java",
                Difficulty.MEDIUM,
                "Explain JVM memory areas.",
                "Heap, Stack, Metaspace",
                "Heap stores objects and stack stores frames."
        );

        assertThat(evaluation.aiFeedback()).isEqualTo("Strong answer.");
        assertThat(evaluation.strengths()).isEqualTo("Clear explanation");
        assertThat(evaluation.improvements()).isEqualTo("Add GC example");
        assertThat(evaluation.score()).isEqualTo(10);
        mockServer.verify();
    }

    @Test
    void missingApiKeyThrowsServiceUnavailable() {
        properties.setApiKey(" ");

        assertThatThrownBy(() -> client.generateQuestions("Java", Difficulty.EASY, 1))
                .isInstanceOf(AiServiceException.class)
                .satisfies(ex -> assertThat(((AiServiceException) ex).getStatus()).isEqualTo(HttpStatus.SERVICE_UNAVAILABLE));
    }
}
