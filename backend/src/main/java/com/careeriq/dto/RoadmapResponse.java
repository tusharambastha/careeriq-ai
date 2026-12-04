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
public class RoadmapResponse {
    private UUID id;
    private boolean configured;
    private String currentRole;
    private String targetRole;
    private String currentSalaryMedian;
    private String targetSalaryMedian;
    private String estimatedTimeToAchieve;
    private String basedOnResumeFileName;
    private List<String> detectedResumeSkills;
    private int overallProgress;
    private int overallReadinessScore;
    private int completedMilestones;
    private int totalMilestones;
    private int completedTasks;
    private int totalTasks;
    private List<RoadmapMilestoneResponse> phases;
    private List<RoadmapSkillGapDto> skillGaps;
    private Instant updatedAt;
}
