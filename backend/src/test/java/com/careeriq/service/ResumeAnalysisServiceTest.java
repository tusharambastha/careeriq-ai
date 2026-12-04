package com.careeriq.service;

import com.careeriq.dto.GeminiResumeFeedback;
import com.careeriq.dto.ResumeAnalysisResponse;
import com.careeriq.entity.ResumeAnalysis;
import com.careeriq.entity.Role;
import com.careeriq.entity.User;
import com.careeriq.repository.ResumeAnalysisRepository;
import com.careeriq.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mock.web.MockMultipartFile;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ResumeAnalysisServiceTest {

    @Mock
    private PdfTextExtractorService pdfTextExtractorService;

    @Mock
    private GeminiResumeClient geminiResumeClient;

    @Mock
    private ResumeAnalysisRepository resumeAnalysisRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private ResumeAnalysisService resumeAnalysisService;

    @Test
    void analyzeAndSavePersistsAnalysisForUser() {
        UUID userId = UUID.randomUUID();
        User user = User.builder()
                .id(userId)
                .fullName("Tushar Ambastha")
                .email("tushar@example.com")
                .password("hashed")
                .role(Role.CANDIDATE)
                .build();

        MockMultipartFile file = new MockMultipartFile(
                "file",
                "tushar_resume.pdf",
                "application/pdf",
                "%PDF-1.4 sample".getBytes()
        );

        GeminiResumeFeedback feedback = GeminiResumeFeedback.builder()
                .score(86)
                .scoreExplanation("Balanced structure and clear technical stack.")
                .overallImpression("Strong candidate profile.")
                .strengths(List.of("Clean layout"))
                .weaknesses(List.of("Add more metrics"))
                .concreteFixes(List.of("Fix 1", "Fix 2", "Fix 3", "Fix 4", "Fix 5"))
                .skillsDetected(List.of("Java", "Spring Boot"))
                .build();

        when(userRepository.findById(userId)).thenReturn(Optional.of(user));
        when(pdfTextExtractorService.extractText(file)).thenReturn("Java Spring Boot PostgreSQL React");
        when(geminiResumeClient.analyzeResume("Java Spring Boot PostgreSQL React", "Backend role"))
                .thenReturn(feedback);
        when(geminiResumeClient.getModelName()).thenReturn("gemini-2.5-flash-lite");

        UUID analysisId = UUID.randomUUID();
        when(resumeAnalysisRepository.save(any(ResumeAnalysis.class))).thenAnswer(invocation -> {
            ResumeAnalysis entity = invocation.getArgument(0);
            entity.setId(analysisId);
            entity.setCreatedAt(Instant.now());
            return entity;
        });

        ResumeAnalysisResponse response = resumeAnalysisService.analyzeAndSave(userId, file, "Backend role");

        verify(resumeAnalysisRepository).save(any(ResumeAnalysis.class));
        assertThat(response.getId()).isEqualTo(analysisId);
        assertThat(response.getFileName()).isEqualTo("tushar_resume.pdf");
        assertThat(response.getWordCount()).isEqualTo(5);
        assertThat(response.getScore()).isEqualTo(86);
        assertThat(response.getConcreteFixes()).hasSize(5);
        assertThat(response.getSkillsDetected()).containsExactly("Java", "Spring Boot");
    }
}
