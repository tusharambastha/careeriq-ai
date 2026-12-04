package com.careeriq.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class JobMatchSummaryResponse {

    private List<JobListingResponse> jobs;
    private List<String> skillsUsed;
    private String resumeFileName;
    private String matchSource;
    private Instant matchedAt;
}
