package com.careeriq.dto;

import com.careeriq.entity.EvaluationMode;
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
public class InterviewSubmissionResponse {
    private UUID id;
    private UUID questionId;
    private String questionText;
    private InterviewCategory category;
    private String categoryLabel;
    private String difficulty;
    private String targetRole;
    private String answerText;
    private int wordCount;
    private int practiceDurationSeconds;
    private EvaluationMode evaluationMode;
    private Integer aiScore;
    private String rating;
    private String feedbackSummary;
    private List<String> strengths;
    private List<String> improvements;
    private String modelUsed;
    private String aiUnavailableNotice;
    private List<String> sampleAnswerPoints;
    private List<String> evaluationCriteria;
    private Instant submittedAt;
}
