package com.interviewassistant.dto;

import com.interviewassistant.model.Difficulty;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/**
 * Request body for creating a new technical interview session.
 */
public record CreateSessionRequest(
        @NotBlank(message = "Topic is required")
        @Size(max = 100, message = "Topic must be 100 characters or fewer")
        String topic,

        @NotNull(message = "Difficulty is required")
        Difficulty difficulty,

        @Min(value = 1, message = "Question count must be at least 1")
        @Max(value = 10, message = "Question count must be at most 10")
        Integer questionCount
) {
    public int resolvedQuestionCount() {
        return questionCount == null ? 3 : questionCount;
    }
}
