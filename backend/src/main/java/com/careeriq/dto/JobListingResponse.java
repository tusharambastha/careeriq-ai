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
public class JobListingResponse {

    private UUID id;
    private String title;
    private String company;
    private String location;
    private String remoteType;
    private String salaryRange;
    private String experienceLevel;
    private String employmentType;
    private String postedDate;
    private String description;
    private List<String> requiredSkills;
    private List<String> responsibilities;
    private List<String> requirements;
    private Integer matchScore;
    private List<String> matchedSkills;
    private List<String> missingSkills;
    private String matchExplanation;
    private String matchSource;
    private boolean saved;
    private boolean applied;
    private Instant createdAt;
}
