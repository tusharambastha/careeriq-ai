package com.careeriq.dto;

import com.careeriq.entity.InterviewCategory;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class InterviewQuestionResponse {
    private UUID id;
    private InterviewCategory category;
    private String categoryLabel;
    private String role;
    private String difficulty;
    private String question;
    private String starContext;
    private List<String> sampleAnswerPoints;
    private List<String> aiEvaluationCriteria;
    private boolean practiced;
    private int attemptCount;
    private Instant latestSubmittedAt;
}
