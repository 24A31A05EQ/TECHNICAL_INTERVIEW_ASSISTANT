package com.interviewassistant.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;

/**
 * Request body for generating additional questions in an existing session.
 */
public record GenerateQuestionsRequest(
        @Min(value = 1, message = "Question count must be at least 1")
        @Max(value = 5, message = "Question count must be at most 5")
        Integer count
) {
    public int resolvedCount() {
        return count == null ? 1 : count;
    }
}
