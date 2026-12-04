package com.careeriq.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UpdateRoadmapGoalsRequest {

    @NotBlank(message = "Current role is required")
    @Size(max = 150, message = "Current role must be 150 characters or fewer")
    private String currentRole;

    @NotBlank(message = "Target role is required")
    @Size(max = 150, message = "Target role must be 150 characters or fewer")
    private String targetRole;

    @Size(max = 60, message = "Current compensation must be 60 characters or fewer")
    private String currentSalaryMedian;

    @Size(max = 60, message = "Target compensation must be 60 characters or fewer")
    private String targetSalaryMedian;

    @NotBlank(message = "Estimated timeframe is required")
    @Size(max = 80, message = "Estimated timeframe must be 80 characters or fewer")
    private String estimatedTimeToAchieve;
}
