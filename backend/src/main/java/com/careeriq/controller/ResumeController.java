package com.careeriq.controller;

import com.careeriq.dto.ResumeAnalysisResponse;
import com.careeriq.exception.InvalidCredentialsException;
import com.careeriq.service.ResumeAnalysisService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/resumes")
@RequiredArgsConstructor
public class ResumeController {

    private final ResumeAnalysisService resumeAnalysisService;

    @PostMapping(value = "/analyze", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ResumeAnalysisResponse> analyzeResume(
            Authentication authentication,
            @RequestPart("file") MultipartFile file,
            @RequestParam(value = "jobDescription", required = false) String jobDescription) {
        UUID userId = extractUserId(authentication);
        ResumeAnalysisResponse response = resumeAnalysisService.analyzeAndSave(userId, file, jobDescription);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/history")
    public ResponseEntity<List<ResumeAnalysisResponse>> getHistory(Authentication authentication) {
        UUID userId = extractUserId(authentication);
        return ResponseEntity.ok(resumeAnalysisService.getHistory(userId));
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
