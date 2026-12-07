package com.careeriq.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateJobRequest {

    @NotBlank(message = "Job title is required")
    private String title;

    @NotBlank(message = "Company name is required")
    private String company;

    @NotBlank(message = "Location is required")
    private String location;

    @NotBlank(message = "Work mode is required")
    private String remoteType;

    @NotBlank(message = "Salary range is required")
    private String salaryRange;

    @NotBlank(message = "Experience level is required")
    private String experienceLevel;

    private String employmentType;

    private String postedDate;

    @NotBlank(message = "Job description is required")
    private String description;

    @NotEmpty(message = "At least one required skill is needed")
    private List<String> requiredSkills;

    private List<String> responsibilities;
    private List<String> requirements;
}
