package com.careeriq.controller;

import com.careeriq.dto.ApplyJobRequest;
import com.careeriq.dto.CreateJobRequest;
import com.careeriq.dto.JobListingResponse;
import com.careeriq.dto.JobMatchRequest;
import com.careeriq.dto.JobMatchSummaryResponse;
import com.careeriq.exception.InvalidCredentialsException;
import com.careeriq.service.JobMatchingService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/jobs")
@RequiredArgsConstructor
public class JobController {

    private final JobMatchingService jobMatchingService;

    @GetMapping
    public ResponseEntity<List<JobListingResponse>> listJobs(Authentication authentication) {
        UUID userId = extractUserId(authentication);
        return ResponseEntity.ok(jobMatchingService.listJobsForUser(userId));
    }

    @PostMapping("/match")
    public ResponseEntity<JobMatchSummaryResponse> matchJobs(
            Authentication authentication,
            @RequestBody(required = false) JobMatchRequest request) {
        UUID userId = extractUserId(authentication);
        return ResponseEntity.ok(jobMatchingService.matchJobsForUser(userId, request));
    }

    @PostMapping
    public ResponseEntity<JobListingResponse> createJob(
            Authentication authentication,
            @Valid @RequestBody CreateJobRequest request) {
        UUID userId = extractUserId(authentication);
        return ResponseEntity.status(HttpStatus.CREATED).body(jobMatchingService.createJob(userId, request));
    }

    @PostMapping("/{jobId}/save")
    public ResponseEntity<JobListingResponse> toggleSave(
            Authentication authentication,
            @PathVariable UUID jobId) {
        UUID userId = extractUserId(authentication);
        return ResponseEntity.ok(jobMatchingService.toggleSaveJob(userId, jobId));
    }

    @PostMapping("/{jobId}/apply")
    public ResponseEntity<JobListingResponse> applyToJob(
            Authentication authentication,
            @PathVariable UUID jobId,
            @RequestBody(required = false) ApplyJobRequest request) {
        UUID userId = extractUserId(authentication);
        return ResponseEntity.ok(jobMatchingService.applyToJob(userId, jobId, request));
    }

    private UUID extractUserId(Authentication authentication) {
        if (authentication == null || authentication.getName() == null) {
            throw new InvalidCredentialsException("Authentication required.");
        }
        try {
            return UUID.fromString(authentication.getName());
        } catch (IllegalArgumentException ex) {
            throw new InvalidCredentialsException("Invalid authentication principal.");
        }
    }
}
