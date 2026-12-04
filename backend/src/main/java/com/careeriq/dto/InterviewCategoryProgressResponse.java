package com.careeriq.dto;

import com.careeriq.entity.InterviewCategory;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class InterviewCategoryProgressResponse {
    private InterviewCategory category;
    private String label;
    private int totalQuestions;
    private int practicedQuestions;
    private int submissionCount;
}
