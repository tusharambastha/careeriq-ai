package com.careeriq.repository;

import com.careeriq.entity.InterviewAnswerSubmission;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface InterviewAnswerSubmissionRepository extends JpaRepository<InterviewAnswerSubmission, UUID> {

    @Query("SELECT s FROM InterviewAnswerSubmission s JOIN FETCH s.question WHERE s.user.id = :userId ORDER BY s.submittedAt DESC")
    List<InterviewAnswerSubmission> findByUserIdWithQuestionOrderBySubmittedAtDesc(@Param("userId") UUID userId);

    @Query("SELECT s FROM InterviewAnswerSubmission s JOIN FETCH s.question WHERE s.user.id = :userId AND s.question.id = :questionId ORDER BY s.submittedAt DESC")
    List<InterviewAnswerSubmission> findByUserIdAndQuestionIdOrderBySubmittedAtDesc(
            @Param("userId") UUID userId,
            @Param("questionId") UUID questionId);

    Optional<InterviewAnswerSubmission> findByIdAndUserId(UUID id, UUID userId);
}
