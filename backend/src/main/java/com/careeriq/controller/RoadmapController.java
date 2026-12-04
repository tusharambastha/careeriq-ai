package com.careeriq.controller;

import com.careeriq.dto.CreateMilestoneRequest;
import com.careeriq.dto.CreateRoadmapRequest;
import com.careeriq.dto.CreateRoadmapTaskRequest;
import com.careeriq.dto.RoadmapResponse;
import com.careeriq.dto.UpdateMilestoneRequest;
import com.careeriq.dto.UpdateRoadmapGoalsRequest;
import com.careeriq.dto.UpdateRoadmapTaskRequest;
import com.careeriq.exception.InvalidCredentialsException;
import com.careeriq.service.CareerRoadmapService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@RestController
@RequestMapping("/api/roadmap")
@RequiredArgsConstructor
public class RoadmapController {

    private final CareerRoadmapService careerRoadmapService;

    @GetMapping
    public ResponseEntity<RoadmapResponse> getRoadmap(Authentication authentication) {
        UUID userId = extractUserId(authentication);
        return ResponseEntity.ok(careerRoadmapService.getRoadmapForUser(userId));
    }

    @PostMapping
    public ResponseEntity<RoadmapResponse> createOrResetRoadmap(
            Authentication authentication,
            @Valid @RequestBody CreateRoadmapRequest request) {
        UUID userId = extractUserId(authentication);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(careerRoadmapService.createOrResetRoadmap(userId, request));
    }

    @PutMapping("/goals")
    public ResponseEntity<RoadmapResponse> updateGoals(
            Authentication authentication,
            @Valid @RequestBody UpdateRoadmapGoalsRequest request) {
        UUID userId = extractUserId(authentication);
        return ResponseEntity.ok(careerRoadmapService.updateGoals(userId, request));
    }

    @PostMapping("/milestones")
    public ResponseEntity<RoadmapResponse> addMilestone(
            Authentication authentication,
            @Valid @RequestBody CreateMilestoneRequest request) {
        UUID userId = extractUserId(authentication);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(careerRoadmapService.addMilestone(userId, request));
    }

    @PatchMapping("/milestones/{milestoneId}")
    public ResponseEntity<RoadmapResponse> updateMilestone(
            Authentication authentication,
            @PathVariable UUID milestoneId,
            @Valid @RequestBody UpdateMilestoneRequest request) {
        UUID userId = extractUserId(authentication);
        return ResponseEntity.ok(careerRoadmapService.updateMilestone(userId, milestoneId, request));
    }

    @DeleteMapping("/milestones/{milestoneId}")
    public ResponseEntity<RoadmapResponse> deleteMilestone(
            Authentication authentication,
            @PathVariable UUID milestoneId) {
        UUID userId = extractUserId(authentication);
        return ResponseEntity.ok(careerRoadmapService.deleteMilestone(userId, milestoneId));
    }

    @PostMapping("/milestones/{milestoneId}/tasks")
    public ResponseEntity<RoadmapResponse> addTask(
            Authentication authentication,
            @PathVariable UUID milestoneId,
            @Valid @RequestBody CreateRoadmapTaskRequest request) {
        UUID userId = extractUserId(authentication);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(careerRoadmapService.addTask(userId, milestoneId, request));
    }

    @PatchMapping("/tasks/{taskId}")
    public ResponseEntity<RoadmapResponse> updateTask(
            Authentication authentication,
            @PathVariable UUID taskId,
            @Valid @RequestBody UpdateRoadmapTaskRequest request) {
        UUID userId = extractUserId(authentication);
        return ResponseEntity.ok(careerRoadmapService.updateTask(userId, taskId, request));
    }

    @DeleteMapping("/tasks/{taskId}")
    public ResponseEntity<RoadmapResponse> deleteTask(
            Authentication authentication,
            @PathVariable UUID taskId) {
        UUID userId = extractUserId(authentication);
        return ResponseEntity.ok(careerRoadmapService.deleteTask(userId, taskId));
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
