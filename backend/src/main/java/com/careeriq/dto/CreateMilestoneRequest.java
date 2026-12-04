package com.careeriq.dto;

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
public class CreateMilestoneRequest {

    @NotBlank(message = "Milestone title is required")
    @Size(max = 200, message = "Milestone title must be 200 characters or fewer")
    private String title;

    @NotBlank(message = "Milestone description is required")
    @Size(max = 2000, message = "Milestone description must be 2000 characters or fewer")
    private String description;

    @Size(max = 100, message = "Duration must be 100 characters or fewer")
    private String duration;

    private List<String> skillsGained;

    @Size(max = 255, message = "Verified credentials must be 255 characters or fewer")
    private String verifiedCredentials;

    private List<String> tasks;
}
