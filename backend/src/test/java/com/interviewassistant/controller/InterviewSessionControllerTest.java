package com.interviewassistant.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.interviewassistant.dto.AnswerEvaluation;
import com.interviewassistant.dto.GeneratedQuestion;
import com.interviewassistant.model.Difficulty;
import com.interviewassistant.service.AiInterviewClient;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class InterviewSessionControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockitoBean
    private AiInterviewClient aiClient;

    @Test
    void fullInterviewFlowCreatesSessionAnswersQuestionsAndCompletesSession() throws Exception {
        when(aiClient.generateQuestions("Spring Boot", Difficulty.MEDIUM, 2))
                .thenReturn(List.of(
                        new GeneratedQuestion("What is dependency injection?", "IoC container, constructor injection"),
                        new GeneratedQuestion("What does @Transactional do?", "Proxy, rollback, ACID")
                ));

        when(aiClient.evaluateAnswer(eq("Spring Boot"), eq(Difficulty.MEDIUM), any(), any(), any()))
                .thenReturn(new AnswerEvaluation("Good explanation.", "Clear IoC definition", "Mention constructor injection", 8))
                .thenReturn(new AnswerEvaluation("Very thorough.", "Covered rollback rules", "Add isolation levels", 10));

        String createBody = """
                {
                  "topic": "Spring Boot",
                  "difficulty": "MEDIUM",
                  "questionCount": 2
                }
                """;

        MvcResult createResult = mockMvc.perform(post("/api/sessions")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(createBody))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.topic").value("Spring Boot"))
                .andExpect(jsonPath("$.status").value("IN_PROGRESS"))
                .andExpect(jsonPath("$.questions.length()").value(2))
                .andReturn();

        JsonNode createdJson = objectMapper.readTree(createResult.getResponse().getContentAsString());
        long sessionId = createdJson.get("id").asLong();
        long question1Id = createdJson.get("questions").get(0).get("id").asLong();
        long question2Id = createdJson.get("questions").get(1).get("id").asLong();

        mockMvc.perform(post("/api/questions/{id}/answer", question1Id)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"answerText\": \"Spring injects dependencies via the IoC container.\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.score").value(8))
                .andExpect(jsonPath("$.aiFeedback").value("Good explanation."));

        // Submitting a duplicate answer for the same question returns 409 Conflict
        mockMvc.perform(post("/api/questions/{id}/answer", question1Id)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"answerText\": \"Duplicate attempt.\"}"))
                .andExpect(status().isConflict());

        mockMvc.perform(post("/api/questions/{id}/answer", question2Id)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"answerText\": \"@Transactional manages commit and rollback boundaries.\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.score").value(10));

        // Verify session is now COMPLETED with overallScore = 9.00
        mockMvc.perform(get("/api/sessions/{id}", sessionId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("COMPLETED"))
                .andExpect(jsonPath("$.overallScore").value(9.0));

        // Verify listing sessions includes the created session
        mockMvc.perform(get("/api/sessions"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(sessionId))
                .andExpect(jsonPath("$[0].questionCount").value(2));
    }

    @Test
    void generateAdditionalQuestionsReopensCompletedSession() throws Exception {
        when(aiClient.generateQuestions("Java", Difficulty.EASY, 1))
                .thenReturn(List.of(new GeneratedQuestion("What is a List?", "Ordered collection")))
                .thenReturn(List.of(new GeneratedQuestion("What is a Set?", "Unique elements")));

        when(aiClient.evaluateAnswer(eq("Java"), eq(Difficulty.EASY), any(), any(), any()))
                .thenReturn(new AnswerEvaluation("Nice.", "Accurate", "Give ArrayList example", 8));

        MvcResult createResult = mockMvc.perform(post("/api/sessions")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"topic\":\"Java\",\"difficulty\":\"EASY\",\"questionCount\":1}"))
                .andExpect(status().isCreated())
                .andReturn();

        JsonNode created = objectMapper.readTree(createResult.getResponse().getContentAsString());
        long sessionId = created.get("id").asLong();
        long questionId = created.get("questions").get(0).get("id").asLong();

        mockMvc.perform(post("/api/questions/{id}/answer", questionId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"answerText\": \"An ordered collection.\"}"))
                .andExpect(status().isCreated());

        mockMvc.perform(post("/api/sessions/{id}/questions", sessionId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"count\": 1}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$[0].questionOrder").value(2))
                .andExpect(jsonPath("$[0].questionText").value("What is a Set?"));

        mockMvc.perform(get("/api/sessions/{id}", sessionId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("IN_PROGRESS"))
                .andExpect(jsonPath("$.questions.length()").value(2));
    }

    @Test
    void validationAndMissingSessionReturnExpectedErrors() throws Exception {
        mockMvc.perform(post("/api/sessions")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"topic\":\"\",\"difficulty\":\"EASY\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400));

        mockMvc.perform(get("/api/sessions/99999"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404));
    }
}
