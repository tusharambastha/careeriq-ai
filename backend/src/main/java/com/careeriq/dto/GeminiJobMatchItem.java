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
public class GeminiJobMatchItem {

    private String jobId;
    private Integer matchScore;
    private List<String> matchedSkills;
    private List<String> missingSkills;
    private String matchExplanation;
}
