package com.interviewassistant;

import com.interviewassistant.model.Difficulty;
import com.interviewassistant.model.InterviewQuestion;
import com.interviewassistant.model.InterviewSession;
import com.interviewassistant.model.SessionStatus;
import com.interviewassistant.model.UserAnswer;
import com.interviewassistant.repository.InterviewQuestionRepository;
import com.interviewassistant.repository.InterviewSessionRepository;
import com.interviewassistant.repository.UserAnswerRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
@Transactional
class InterviewAssistantApplicationTests {

    @Autowired
    private InterviewSessionRepository sessionRepository;

    @Autowired
    private InterviewQuestionRepository questionRepository;

    @Autowired
    private UserAnswerRepository answerRepository;

    @Test
    void contextLoadsAndPersistsEntities() {
        InterviewSession session = new InterviewSession();
        session.setTopic("Java 21");
        session.setDifficulty(Difficulty.MEDIUM);
        InterviewSession savedSession = sessionRepository.save(session);

        InterviewQuestion question = new InterviewQuestion();
        question.setSession(savedSession);
        question.setQuestionOrder(1);
        question.setQuestionText("What are Java records?");
        InterviewQuestion savedQuestion = questionRepository.save(question);

        UserAnswer answer = new UserAnswer();
        answer.setQuestion(savedQuestion);
        answer.setAnswerText("Immutable data carriers introduced in Java.");
        answer.setScore(9);
        UserAnswer savedAnswer = answerRepository.save(answer);

        assertThat(savedSession.getId()).isNotNull();
        assertThat(savedSession.getStatus()).isEqualTo(SessionStatus.IN_PROGRESS);
        assertThat(savedQuestion.getId()).isNotNull();
        assertThat(savedAnswer.getId()).isNotNull();
        assertThat(answerRepository.findByQuestionId(savedQuestion.getId())).isPresent();
    }
}
