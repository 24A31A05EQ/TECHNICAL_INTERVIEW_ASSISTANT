package com.interviewassistant.controller;

import com.interviewassistant.dto.CreateSessionRequest;
import com.interviewassistant.dto.GenerateQuestionsRequest;
import com.interviewassistant.dto.QuestionResponse;
import com.interviewassistant.dto.SessionDetailResponse;
import com.interviewassistant.dto.SessionSummaryResponse;
import com.interviewassistant.service.InterviewSessionService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/sessions")
public class InterviewSessionController {

    private final InterviewSessionService sessionService;

    public InterviewSessionController(InterviewSessionService sessionService) {
        this.sessionService = sessionService;
    }

    @PostMapping
    public ResponseEntity<SessionDetailResponse> createSession(
            @Valid @RequestBody CreateSessionRequest request
    ) {
        SessionDetailResponse created = sessionService.createSession(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @GetMapping
    public ResponseEntity<List<SessionSummaryResponse>> listSessions() {
        return ResponseEntity.ok(sessionService.listSessions());
    }

    @GetMapping("/{sessionId}")
    public ResponseEntity<SessionDetailResponse> getSession(@PathVariable Long sessionId) {
        return ResponseEntity.ok(sessionService.getSession(sessionId));
    }

    @PostMapping("/{sessionId}/questions")
    public ResponseEntity<List<QuestionResponse>> generateAdditionalQuestions(
            @PathVariable Long sessionId,
            @Valid @RequestBody(required = false) GenerateQuestionsRequest request
    ) {
        int count = request == null ? 1 : request.resolvedCount();
        List<QuestionResponse> questions = sessionService.generateAdditionalQuestions(sessionId, count);
        return ResponseEntity.status(HttpStatus.CREATED).body(questions);
    }
}
