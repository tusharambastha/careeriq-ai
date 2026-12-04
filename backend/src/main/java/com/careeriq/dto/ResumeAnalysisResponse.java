package com.careeriq.dto;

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
public class ResumeAnalysisResponse {

    private UUID id;
    private String fileName;
    private Long fileSizeBytes;
    private Integer wordCount;
    private Integer score;
    private String scoreExplanation;
    private String overallImpression;
    private List<String> strengths;
    private List<String> weaknesses;
    private List<String> concreteFixes;
    private List<String> skillsDetected;
    private String modelUsed;
    private Instant analyzedAt;
}
