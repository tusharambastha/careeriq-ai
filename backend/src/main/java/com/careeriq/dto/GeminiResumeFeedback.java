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
public class GeminiResumeFeedback {

    private Integer score;
    private String scoreExplanation;
    private String overallImpression;
    private List<String> strengths;
    private List<String> weaknesses;
    private List<String> concreteFixes;
    private List<String> skillsDetected;
}
