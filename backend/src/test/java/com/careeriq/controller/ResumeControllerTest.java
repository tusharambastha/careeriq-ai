package com.careeriq.controller;

import com.careeriq.config.CorsConfig;
import com.careeriq.config.SecurityConfig;
import com.careeriq.dto.ResumeAnalysisResponse;
import com.careeriq.entity.Role;
import com.careeriq.entity.User;
import com.careeriq.exception.AiConfigurationException;
import com.careeriq.exception.GlobalExceptionHandler;
import com.careeriq.security.JwtAuthenticationFilter;
import com.careeriq.service.GuestUserService;
import com.careeriq.service.JwtService;
import com.careeriq.service.ResumeAnalysisService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = ResumeController.class)
@Import({SecurityConfig.class, JwtAuthenticationFilter.class, JwtService.class, GlobalExceptionHandler.class, CorsConfig.class})
@TestPropertySource(properties = {
        "app.jwt.secret=careeriq-test-jwt-secret-key-at-least-32-bytes",
        "app.jwt.expiration-ms=86400000"
})
class ResumeControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JwtService jwtService;

    @MockitoBean
    private ResumeAnalysisService resumeAnalysisService;

    @MockitoBean
    private GuestUserService guestUserService;

    private void stubUserIdResolution(UUID defaultGuestId) {
        when(guestUserService.resolveUserId(any())).thenAnswer(invocation -> {
            org.springframework.security.core.Authentication auth = invocation.getArgument(0);
            if (auth != null && auth.getName() != null && !"anonymousUser".equalsIgnoreCase(auth.getName())) {
                return UUID.fromString(auth.getName());
            }
            return defaultGuestId;
        });
    }

    private String generateTokenFor(UUID userId) {
        User user = User.builder()
                .id(userId)
                .fullName("Tushar Ambastha")
                .email("tushar@example.com")
                .password("hashed")
                .role(Role.CANDIDATE)
                .build();
        return jwtService.generateToken(user);
    }

    @Test
    void analyzeWorksWithoutAuthenticationUsingGuestWorkspace() throws Exception {
        UUID guestId = UUID.randomUUID();
        stubUserIdResolution(guestId);

        MockMultipartFile file = new MockMultipartFile(
                "file",
                "resume.pdf",
                "application/pdf",
                "%PDF-1.4 test".getBytes()
        );

        ResumeAnalysisResponse stubResponse = ResumeAnalysisResponse.builder()
                .id(UUID.randomUUID())
                .fileName("resume.pdf")
                .fileSizeBytes(13L)
                .wordCount(380)
                .score(82)
                .scoreExplanation("Strong Java and Spring Boot alignment.")
                .overallImpression("Solid engineering profile.")
                .strengths(List.of("Backend APIs"))
                .weaknesses(List.of("Add quantified outcomes"))
                .concreteFixes(List.of("Fix 1", "Fix 2"))
                .skillsDetected(List.of("Java", "Spring Boot", "React"))
                .modelUsed("gemini-2.5-flash-lite")
                .analyzedAt(Instant.now())
                .build();

        when(resumeAnalysisService.analyzeAndSave(eq(guestId), any(), any())).thenReturn(stubResponse);

        mockMvc.perform(multipart("/api/resumes/analyze").file(file))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.fileName").value("resume.pdf"))
                .andExpect(jsonPath("$.score").value(82))
                .andExpect(jsonPath("$.skillsDetected[0]").value("Java"));
    }

    @Test
    void historyWorksWithoutAuthenticationUsingGuestWorkspace() throws Exception {
        UUID guestId = UUID.randomUUID();
        stubUserIdResolution(guestId);
        when(resumeAnalysisService.getHistory(guestId)).thenReturn(List.of());

        mockMvc.perform(get("/api/resumes/history"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray());
    }

    @Test
    void authenticatedAnalyzeReturnsStructuredFeedback() throws Exception {
        UUID userId = UUID.randomUUID();
        String token = generateTokenFor(userId);
        stubUserIdResolution(userId);

        MockMultipartFile file = new MockMultipartFile(
                "file",
                "resume.pdf",
                "application/pdf",
                "%PDF-1.4 test".getBytes()
        );

        ResumeAnalysisResponse stubResponse = ResumeAnalysisResponse.builder()
                .id(UUID.randomUUID())
                .fileName("resume.pdf")
                .fileSizeBytes(13L)
                .wordCount(420)
                .score(85)
                .scoreExplanation("Strong backend stack and structure.")
                .overallImpression("Well-structured engineering resume.")
                .strengths(List.of("Clear projects"))
                .weaknesses(List.of("Missing metrics"))
                .concreteFixes(List.of("Fix 1", "Fix 2", "Fix 3", "Fix 4", "Fix 5"))
                .skillsDetected(List.of("Java", "Spring Boot"))
                .modelUsed("gemini-2.5-flash-lite")
                .analyzedAt(Instant.now())
                .build();

        when(resumeAnalysisService.analyzeAndSave(eq(userId), any(), eq("Backend Engineer")))
                .thenReturn(stubResponse);

        mockMvc.perform(multipart("/api/resumes/analyze")
                        .file(file)
                        .param("jobDescription", "Backend Engineer")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.fileName").value("resume.pdf"))
                .andExpect(jsonPath("$.score").value(85))
                .andExpect(jsonPath("$.scoreExplanation").value("Strong backend stack and structure."))
                .andExpect(jsonPath("$.overallImpression").value("Well-structured engineering resume."))
                .andExpect(jsonPath("$.concreteFixes.length()").value(5))
                .andExpect(jsonPath("$.skillsDetected[0]").value("Java"));
    }

    @Test
    void missingGeminiKeyReturnsServiceUnavailable() throws Exception {
        UUID userId = UUID.randomUUID();
        String token = generateTokenFor(userId);
        stubUserIdResolution(userId);

        MockMultipartFile file = new MockMultipartFile(
                "file",
                "resume.pdf",
                "application/pdf",
                "%PDF-1.4 test".getBytes()
        );

        when(resumeAnalysisService.analyzeAndSave(eq(userId), any(), any()))
                .thenThrow(new AiConfigurationException("Gemini API key is not configured on the server."));

        mockMvc.perform(multipart("/api/resumes/analyze")
                        .file(file)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isServiceUnavailable())
                .andExpect(jsonPath("$.status").value(503))
                .andExpect(jsonPath("$.message").value("Gemini API key is not configured on the server."));
    }

    @Test
    void scannedPdfErrorReturnsBadRequestWithOcrGuidance() throws Exception {
        UUID userId = UUID.randomUUID();
        String token = generateTokenFor(userId);
        stubUserIdResolution(userId);

        MockMultipartFile file = new MockMultipartFile(
                "file",
                "scanned.pdf",
                "application/pdf",
                "%PDF-1.4 scanned".getBytes()
        );

        when(resumeAnalysisService.analyzeAndSave(eq(userId), any(), any()))
                .thenThrow(new com.careeriq.exception.BadRequestException(
                        "No readable text was found in this PDF. It appears to be scanned or image-based and requires OCR before analysis — please upload a searchable text-based PDF."
                ));

        mockMvc.perform(multipart("/api/resumes/analyze")
                        .file(file)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.message").value(org.hamcrest.Matchers.containsString("OCR")));
    }
}
