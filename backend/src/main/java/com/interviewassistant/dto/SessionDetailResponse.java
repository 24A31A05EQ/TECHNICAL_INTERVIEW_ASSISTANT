package com.interviewassistant.dto;

import com.interviewassistant.model.Difficulty;
import com.interviewassistant.model.SessionStatus;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.List;

/**
 * Full details of an interview session including its questions and submitted feedback.
 */
public record SessionDetailResponse(
        Long id,
        String topic,
        Difficulty difficulty,
        SessionStatus status,
        BigDecimal overallScore,
        OffsetDateTime createdAt,
        OffsetDateTime completedAt,
        List<QuestionResponse> questions
) {
}
