package com.careeriq.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class GeminiInterviewEvaluation {
    private Integer score;
    private String rating;
    private String feedbackSummary;
    private List<String> strengths;
    private List<String> improvements;
}
