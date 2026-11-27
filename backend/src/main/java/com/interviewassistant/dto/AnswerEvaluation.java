package com.interviewassistant.dto;

/**
 * Structured answer evaluation returned by the AI provider.
 */
public record AnswerEvaluation(
        String aiFeedback,
        String strengths,
        String improvements,
        int score
) {
}
