package com.careeriq.repository;

import com.careeriq.entity.InterviewCategory;
import com.careeriq.entity.InterviewQuestion;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface InterviewQuestionRepository extends JpaRepository<InterviewQuestion, UUID> {

    List<InterviewQuestion> findAllByOrderByQuestionOrderAsc();

    List<InterviewQuestion> findByCategoryOrderByQuestionOrderAsc(InterviewCategory category);
}
