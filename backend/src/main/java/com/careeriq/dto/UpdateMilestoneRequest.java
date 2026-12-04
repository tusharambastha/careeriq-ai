package com.careeriq.dto;

import com.careeriq.entity.MilestoneStatus;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UpdateMilestoneRequest {

    private MilestoneStatus status;

    @Min(value = 0, message = "Progress must be between 0 and 100")
    @Max(value = 100, message = "Progress must be between 0 and 100")
    private Integer progress;

    @Size(max = 200, message = "Milestone title must be 200 characters or fewer")
    private String title;

    @Size(max = 2000, message = "Milestone description must be 2000 characters or fewer")
    private String description;

    @Size(max = 100, message = "Duration must be 100 characters or fewer")
    private String duration;

    @Size(max = 255, message = "Verified credentials must be 255 characters or fewer")
    private String verifiedCredentials;
}
