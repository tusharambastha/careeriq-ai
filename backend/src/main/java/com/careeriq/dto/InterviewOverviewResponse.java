package com.careeriq.dto;

import com.careeriq.entity.EvaluationMode;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class InterviewOverviewResponse {
    private boolean aiAvailable;
    private EvaluationMode practiceMode;
    private int totalQuestions;
    private int practicedQuestionCount;
    private int totalSubmissions;
    private int progressPercentage;
    private List<InterviewCategoryProgressResponse> categoryProgress;
    private List<InterviewQuestionResponse> questions;
}
