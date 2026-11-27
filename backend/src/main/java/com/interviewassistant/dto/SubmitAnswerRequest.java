package com.interviewassistant.dto;

import jakarta.validation.constraints.NotBlank;

/**
 * Request body for submitting an answer to an interview question.
 */
public record SubmitAnswerRequest(
        @NotBlank(message = "Answer text is required")
        String answerText
) {
}
