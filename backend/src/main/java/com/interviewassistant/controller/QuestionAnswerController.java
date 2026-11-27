package com.interviewassistant.controller;

import com.interviewassistant.dto.AnswerFeedbackResponse;
import com.interviewassistant.dto.SubmitAnswerRequest;
import com.interviewassistant.service.InterviewSessionService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/questions")
public class QuestionAnswerController {

    private final InterviewSessionService sessionService;

    public QuestionAnswerController(InterviewSessionService sessionService) {
        this.sessionService = sessionService;
    }

    @PostMapping("/{questionId}/answer")
    public ResponseEntity<AnswerFeedbackResponse> submitAnswer(
            @PathVariable Long questionId,
            @Valid @RequestBody SubmitAnswerRequest request
    ) {
        AnswerFeedbackResponse feedback = sessionService.submitAnswer(questionId, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(feedback);
    }
}
