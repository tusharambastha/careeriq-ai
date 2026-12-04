package com.careeriq.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RoadmapTaskResponse {
    private UUID id;
    private Integer taskOrder;
    private String title;
    private String resourceHint;
    private boolean completed;
    private Instant completedAt;
}
