package com.interviewassistant.service;

import com.interviewassistant.dto.AnswerEvaluation;
import com.interviewassistant.dto.AnswerFeedbackResponse;
import com.interviewassistant.dto.CreateSessionRequest;
import com.interviewassistant.dto.GeneratedQuestion;
import com.interviewassistant.dto.QuestionResponse;
import com.interviewassistant.dto.SessionDetailResponse;
import com.interviewassistant.dto.SessionSummaryResponse;
import com.interviewassistant.dto.SubmitAnswerRequest;
import com.interviewassistant.exception.DuplicateAnswerException;
import com.interviewassistant.exception.ResourceNotFoundException;
import com.interviewassistant.model.InterviewQuestion;
import com.interviewassistant.model.InterviewSession;
import com.interviewassistant.model.SessionStatus;
import com.interviewassistant.model.UserAnswer;
import com.interviewassistant.repository.InterviewQuestionRepository;
import com.interviewassistant.repository.InterviewSessionRepository;
import com.interviewassistant.repository.UserAnswerRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

@Service
public class InterviewSessionService {

    private final InterviewSessionRepository sessionRepository;
    private final InterviewQuestionRepository questionRepository;
    private final UserAnswerRepository answerRepository;
    private final AiInterviewClient aiClient;

    public InterviewSessionService(
            InterviewSessionRepository sessionRepository,
            InterviewQuestionRepository questionRepository,
            UserAnswerRepository answerRepository,
            AiInterviewClient aiClient
    ) {
        this.sessionRepository = sessionRepository;
        this.questionRepository = questionRepository;
        this.answerRepository = answerRepository;
        this.aiClient = aiClient;
    }

    @Transactional
    public SessionDetailResponse createSession(CreateSessionRequest request) {
        int count = request.resolvedQuestionCount();
        List<GeneratedQuestion> generated = aiClient.generateQuestions(
                request.topic().trim(),
                request.difficulty(),
                count
        );

        InterviewSession session = new InterviewSession();
        session.setTopic(request.topic().trim());
        session.setDifficulty(request.difficulty());
        session.setStatus(SessionStatus.IN_PROGRESS);
        InterviewSession savedSession = sessionRepository.save(session);

        List<InterviewQuestion> savedQuestions = saveGeneratedQuestions(savedSession, generated, 1);
        return toDetailResponse(savedSession, savedQuestions);
    }

    @Transactional(readOnly = true)
    public List<SessionSummaryResponse> listSessions() {
        return sessionRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(session -> new SessionSummaryResponse(
                        session.getId(),
                        session.getTopic(),
                        session.getDifficulty(),
                        session.getStatus(),
                        session.getOverallScore(),
                        questionRepository.findBySessionIdOrderByQuestionOrderAsc(session.getId()).size(),
                        session.getCreatedAt(),
                        session.getCompletedAt()
                ))
                .toList();
    }

    @Transactional(readOnly = true)
    public SessionDetailResponse getSession(Long sessionId) {
        InterviewSession session = findSessionOrThrow(sessionId);
        List<InterviewQuestion> questions = questionRepository.findBySessionIdOrderByQuestionOrderAsc(sessionId);
        return toDetailResponse(session, questions);
    }

    @Transactional
    public List<QuestionResponse> generateAdditionalQuestions(Long sessionId, int count) {
        InterviewSession session = findSessionOrThrow(sessionId);
        List<InterviewQuestion> existing = questionRepository.findBySessionIdOrderByQuestionOrderAsc(sessionId);
        int nextOrder = existing.stream()
                .mapToInt(InterviewQuestion::getQuestionOrder)
                .max()
                .orElse(0) + 1;

        List<GeneratedQuestion> generated = aiClient.generateQuestions(
                session.getTopic(),
                session.getDifficulty(),
                count
        );

        if (session.getStatus() == SessionStatus.COMPLETED) {
            session.setStatus(SessionStatus.IN_PROGRESS);
            session.setCompletedAt(null);
            session.setOverallScore(null);
            sessionRepository.save(session);
        }

        List<InterviewQuestion> savedQuestions = saveGeneratedQuestions(session, generated, nextOrder);
        return savedQuestions.stream().map(this::toQuestionResponse).toList();
    }

    @Transactional
    public AnswerFeedbackResponse submitAnswer(Long questionId, SubmitAnswerRequest request) {
        InterviewQuestion question = questionRepository.findById(questionId)
                .orElseThrow(() -> new ResourceNotFoundException("Question not found with id: " + questionId));

        if (answerRepository.findByQuestionId(questionId).isPresent()) {
            throw new DuplicateAnswerException("An answer has already been submitted for question id: " + questionId);
        }

        InterviewSession session = question.getSession();
        AnswerEvaluation evaluation = aiClient.evaluateAnswer(
                session.getTopic(),
                session.getDifficulty(),
                question.getQuestionText(),
                question.getExpectedConcepts(),
                request.answerText().trim()
        );

        UserAnswer answer = new UserAnswer();
        answer.setQuestion(question);
        answer.setAnswerText(request.answerText().trim());
        answer.setAiFeedback(evaluation.aiFeedback());
        answer.setStrengths(evaluation.strengths());
        answer.setImprovements(evaluation.improvements());
        answer.setScore(evaluation.score());

        UserAnswer savedAnswer = answerRepository.save(answer);
        question.setUserAnswer(savedAnswer);

        updateSessionCompletionIfFinished(session);
        return toAnswerFeedbackResponse(savedAnswer);
    }

    private InterviewSession findSessionOrThrow(Long sessionId) {
        return sessionRepository.findById(sessionId)
                .orElseThrow(() -> new ResourceNotFoundException("Interview session not found with id: " + sessionId));
    }

    private List<InterviewQuestion> saveGeneratedQuestions(
            InterviewSession session,
            List<GeneratedQuestion> generated,
            int startOrder
    ) {
        List<InterviewQuestion> questions = new ArrayList<>();
        int order = startOrder;
        for (GeneratedQuestion item : generated) {
            InterviewQuestion question = new InterviewQuestion();
            question.setSession(session);
            question.setQuestionOrder(order++);
            question.setQuestionText(item.questionText());
            question.setExpectedConcepts(item.expectedConcepts());
            questions.add(questionRepository.save(question));
        }
        return questions;
    }

    private void updateSessionCompletionIfFinished(InterviewSession session) {
        List<InterviewQuestion> sessionQuestions =
                questionRepository.findBySessionIdOrderByQuestionOrderAsc(session.getId());

        List<UserAnswer> answers = sessionQuestions.stream()
                .map(q -> answerRepository.findByQuestionId(q.getId()).orElse(null))
                .toList();

        if (!sessionQuestions.isEmpty() && answers.stream().allMatch(Objects::nonNull)) {
            double average = answers.stream()
                    .map(UserAnswer::getScore)
                    .filter(Objects::nonNull)
                    .mapToInt(Integer::intValue)
                    .average()
                    .orElse(0.0);

            session.setStatus(SessionStatus.COMPLETED);
            session.setCompletedAt(OffsetDateTime.now());
            session.setOverallScore(BigDecimal.valueOf(average).setScale(2, RoundingMode.HALF_UP));
            sessionRepository.save(session);
        }
    }

    private SessionDetailResponse toDetailResponse(InterviewSession session, List<InterviewQuestion> questions) {
        List<QuestionResponse> questionResponses = questions.stream()
                .map(this::toQuestionResponse)
                .toList();

        return new SessionDetailResponse(
                session.getId(),
                session.getTopic(),
                session.getDifficulty(),
                session.getStatus(),
                session.getOverallScore(),
                session.getCreatedAt(),
                session.getCompletedAt(),
                questionResponses
        );
    }

    private QuestionResponse toQuestionResponse(InterviewQuestion question) {
        AnswerFeedbackResponse answerResponse = answerRepository.findByQuestionId(question.getId())
                .map(this::toAnswerFeedbackResponse)
                .orElse(null);

        return new QuestionResponse(
                question.getId(),
                question.getQuestionOrder(),
                question.getQuestionText(),
                question.getExpectedConcepts(),
                question.getCreatedAt(),
                answerResponse
        );
    }

    private AnswerFeedbackResponse toAnswerFeedbackResponse(UserAnswer answer) {
        return new AnswerFeedbackResponse(
                answer.getId(),
                answer.getQuestion().getId(),
                answer.getAnswerText(),
                answer.getAiFeedback(),
                answer.getStrengths(),
                answer.getImprovements(),
                answer.getScore(),
                answer.getSubmittedAt()
        );
    }
}
