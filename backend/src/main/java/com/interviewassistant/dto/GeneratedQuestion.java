package com.interviewassistant.dto;

/**
 * Structured question returned by the AI provider.
 */
public record GeneratedQuestion(
        String questionText,
        String expectedConcepts
) {
}
