package com.interviewassistant.dto;

import com.interviewassistant.model.Difficulty;
import com.interviewassistant.model.SessionStatus;

import java.math.BigDecimal;
import java.time.OffsetDateTime;

/**
 * Summary view of an interview session for listing history.
 */
public record SessionSummaryResponse(
        Long id,
        String topic,
        Difficulty difficulty,
        SessionStatus status,
        BigDecimal overallScore,
        int questionCount,
        OffsetDateTime createdAt,
        OffsetDateTime completedAt
) {
}
