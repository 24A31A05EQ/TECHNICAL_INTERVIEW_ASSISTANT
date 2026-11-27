package com.interviewassistant.repository;

import com.interviewassistant.model.InterviewQuestion;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface InterviewQuestionRepository extends JpaRepository<InterviewQuestion, Long> {

    List<InterviewQuestion> findBySessionIdOrderByQuestionOrderAsc(Long sessionId);
}
