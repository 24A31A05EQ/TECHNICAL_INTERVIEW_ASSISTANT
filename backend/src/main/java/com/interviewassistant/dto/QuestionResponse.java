package com.interviewassistant.dto;

import java.time.OffsetDateTime;

/**
 * Interview question payload including any submitted answer and AI feedback.
 */
public record QuestionResponse(
        Long id,
        Integer questionOrder,
        String questionText,
        String expectedConcepts,
        OffsetDateTime createdAt,
        AnswerFeedbackResponse answer
) {
}
