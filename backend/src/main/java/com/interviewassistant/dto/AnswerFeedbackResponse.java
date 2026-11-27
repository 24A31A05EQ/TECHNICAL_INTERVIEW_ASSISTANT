package com.interviewassistant.dto;

import java.time.OffsetDateTime;

/**
 * Answer and AI evaluation feedback returned for a question.
 */
public record AnswerFeedbackResponse(
        Long answerId,
        Long questionId,
        String answerText,
        String aiFeedback,
        String strengths,
        String improvements,
        Integer score,
        OffsetDateTime submittedAt
) {
}
