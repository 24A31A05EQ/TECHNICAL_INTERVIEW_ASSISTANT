package com.interviewassistant.repository;

import com.interviewassistant.model.UserAnswer;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UserAnswerRepository extends JpaRepository<UserAnswer, Long> {

    Optional<UserAnswer> findByQuestionId(Long questionId);
}
