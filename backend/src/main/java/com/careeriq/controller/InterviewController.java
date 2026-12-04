package com.careeriq.controller;

import com.careeriq.dto.InterviewOverviewResponse;
import com.careeriq.dto.InterviewQuestionResponse;
import com.careeriq.dto.InterviewSubmissionResponse;
import com.careeriq.dto.SubmitInterviewAnswerRequest;
import com.careeriq.exception.InvalidCredentialsException;
import com.careeriq.service.InterviewPrepService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/interview")
@RequiredArgsConstructor
public class InterviewController {

    private final InterviewPrepService interviewPrepService;

    @GetMapping("/overview")
    public ResponseEntity<InterviewOverviewResponse> getOverview(
            Authentication authentication,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String difficulty,
            @RequestParam(required = false) String role) {
        UUID userId = extractUserId(authentication);
        return ResponseEntity.ok(interviewPrepService.getOverview(userId, category, difficulty, role));
    }

    @GetMapping("/questions")
    public ResponseEntity<List<InterviewQuestionResponse>> listQuestions(
            Authentication authentication,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String difficulty,
            @RequestParam(required = false) String role) {
        UUID userId = extractUserId(authentication);
        return ResponseEntity.ok(interviewPrepService.getOverview(userId, category, difficulty, role).getQuestions());
    }

    @PostMapping("/answers")
    public ResponseEntity<InterviewSubmissionResponse> submitAnswer(
            Authentication authentication,
            @Valid @RequestBody SubmitInterviewAnswerRequest request) {
        UUID userId = extractUserId(authentication);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(interviewPrepService.submitAnswer(userId, request));
    }

    @GetMapping("/history")
    public ResponseEntity<List<InterviewSubmissionResponse>> getHistory(
            Authentication authentication,
            @RequestParam(required = false) UUID questionId) {
        UUID userId = extractUserId(authentication);
        return ResponseEntity.ok(interviewPrepService.getAnswerHistory(userId, questionId));
    }

    @DeleteMapping("/history/{submissionId}")
    public ResponseEntity<Void> deleteSubmission(
            Authentication authentication,
            @PathVariable UUID submissionId) {
        UUID userId = extractUserId(authentication);
        interviewPrepService.deleteSubmission(userId, submissionId);
        return ResponseEntity.noContent().build();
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
