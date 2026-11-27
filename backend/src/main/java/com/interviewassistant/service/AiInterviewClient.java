package com.interviewassistant.service;

import com.interviewassistant.dto.AnswerEvaluation;
import com.interviewassistant.dto.GeneratedQuestion;
import com.interviewassistant.model.Difficulty;

import java.util.List;

/**
 * Abstraction for AI-powered interview question generation and answer evaluation.
 */
public interface AiInterviewClient {

    List<GeneratedQuestion> generateQuestions(String topic, Difficulty difficulty, int count);

    AnswerEvaluation evaluateAnswer(
            String topic,
            Difficulty difficulty,
            String questionText,
            String expectedConcepts,
            String userAnswer
    );
}
