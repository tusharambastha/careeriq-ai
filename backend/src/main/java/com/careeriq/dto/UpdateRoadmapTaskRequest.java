package com.careeriq.dto;

import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UpdateRoadmapTaskRequest {

    private Boolean completed;

    @Size(max = 255, message = "Task title must be 255 characters or fewer")
    private String title;

    @Size(max = 255, message = "Resource hint must be 255 characters or fewer")
    private String resourceHint;
}
