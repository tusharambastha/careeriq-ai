package com.careeriq.dto;

import com.careeriq.entity.MilestoneStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RoadmapMilestoneResponse {
    private UUID id;
    private Integer phaseOrder;
    private String number;
    private String title;
    private String description;
    private String duration;
    private MilestoneStatus status;
    private Integer progress;
    private List<String> skillsGained;
    private String verifiedCredentials;
    private int completedTaskCount;
    private int totalTaskCount;
    private List<RoadmapTaskResponse> tasks;
}
