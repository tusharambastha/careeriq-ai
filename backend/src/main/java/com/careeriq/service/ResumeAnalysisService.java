package com.careeriq.service;

import com.careeriq.dto.GeminiResumeFeedback;
import com.careeriq.dto.ResumeAnalysisResponse;
import com.careeriq.entity.ResumeAnalysis;
import com.careeriq.entity.User;
import com.careeriq.exception.InvalidCredentialsException;
import com.careeriq.repository.ResumeAnalysisRepository;
import com.careeriq.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ResumeAnalysisService {

    private final PdfTextExtractorService pdfTextExtractorService;
    private final GeminiResumeClient geminiResumeClient;
    private final ResumeAnalysisRepository resumeAnalysisRepository;
    private final UserRepository userRepository;

    @Transactional
    public ResumeAnalysisResponse analyzeAndSave(UUID userId, MultipartFile file, String jobDescription) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new InvalidCredentialsException("Authenticated user account was not found."));

        String extractedText = pdfTextExtractorService.extractText(file);
        int wordCount = extractedText.split("\\s+").length;

        GeminiResumeFeedback feedback = geminiResumeClient.analyzeResume(extractedText, jobDescription);

        String trimmedJd = (jobDescription != null && !jobDescription.isBlank())
                ? jobDescription.trim()
                : null;

        ResumeAnalysis entity = ResumeAnalysis.builder()
                .user(user)
                .fileName(file.getOriginalFilename() != null ? file.getOriginalFilename().trim() : "resume.pdf")
                .fileSizeBytes(file.getSize())
                .wordCount(wordCount)
                .jobDescription(trimmedJd)
                .score(feedback.getScore())
                .scoreExplanation(feedback.getScoreExplanation())
                .overallImpression(feedback.getOverallImpression())
                .strengths(feedback.getStrengths())
                .weaknesses(feedback.getWeaknesses())
                .concreteFixes(feedback.getConcreteFixes())
                .skillsDetected(feedback.getSkillsDetected())
                .modelUsed(geminiResumeClient.getModelName())
                .build();

        ResumeAnalysis saved = resumeAnalysisRepository.save(entity);
        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<ResumeAnalysisResponse> getHistory(UUID userId) {
        return resumeAnalysisRepository.findTop10ByUserIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    private ResumeAnalysisResponse toResponse(ResumeAnalysis entity) {
        return ResumeAnalysisResponse.builder()
                .id(entity.getId())
                .fileName(entity.getFileName())
                .fileSizeBytes(entity.getFileSizeBytes())
                .wordCount(entity.getWordCount())
                .score(entity.getScore())
                .scoreExplanation(entity.getScoreExplanation())
                .overallImpression(entity.getOverallImpression())
                .strengths(entity.getStrengths())
                .weaknesses(entity.getWeaknesses())
                .concreteFixes(entity.getConcreteFixes())
                .skillsDetected(entity.getSkillsDetected())
                .modelUsed(entity.getModelUsed())
                .analyzedAt(entity.getCreatedAt())
                .build();
    }
}
