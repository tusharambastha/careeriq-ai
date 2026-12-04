package com.careeriq.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateRoadmapRequest {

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

    @Size(max = 80, message = "Estimated timeframe must be 80 characters or fewer")
    private String estimatedTimeToAchieve;

    /**
     * When true (or when no custom milestones are supplied on initial setup),
     * generates structured starter milestones at 0% initial completion tailored to the target role.
     */
    private Boolean useStarterMilestones;

    private List<@Valid CreateMilestoneRequest> milestones;
}
