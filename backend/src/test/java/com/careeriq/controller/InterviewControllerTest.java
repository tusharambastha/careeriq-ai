package com.careeriq.controller;

import com.careeriq.config.CorsConfig;
import com.careeriq.config.SecurityConfig;
import com.careeriq.dto.InterviewCategoryProgressResponse;
import com.careeriq.dto.InterviewOverviewResponse;
import com.careeriq.dto.InterviewQuestionResponse;
import com.careeriq.dto.InterviewSubmissionResponse;
import com.careeriq.entity.EvaluationMode;
import com.careeriq.entity.InterviewCategory;
import com.careeriq.entity.Role;
import com.careeriq.entity.User;
import com.careeriq.exception.GlobalExceptionHandler;
import com.careeriq.exception.ResourceNotFoundException;
import com.careeriq.security.JwtAuthenticationFilter;
import com.careeriq.service.InterviewPrepService;
import com.careeriq.service.JwtService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.ArgumentMatchers.isNull;
import static org.mockito.Mockito.doNothing;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = InterviewController.class)
@Import({SecurityConfig.class, JwtAuthenticationFilter.class, JwtService.class, GlobalExceptionHandler.class, CorsConfig.class})
@TestPropertySource(properties = {
        "app.jwt.secret=careeriq-test-jwt-secret-key-at-least-32-bytes",
        "app.jwt.expiration-ms=86400000"
})
class InterviewControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JwtService jwtService;

    @MockitoBean
    private InterviewPrepService interviewPrepService;

    private String tokenFor(UUID userId, Role role) {
        User user = User.builder()
                .id(userId)
                .fullName("Interview Tester")
                .email("interview@example.com")
                .password("hashed")
                .role(role)
                .build();
        return jwtService.generateToken(user);
    }

    @Test
    void endpointsRequireAuthentication() throws Exception {
        mockMvc.perform(get("/api/interview/overview"))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(get("/api/interview/history"))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(post("/api/interview/answers")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"questionId\":\"" + UUID.randomUUID() + "\",\"answerText\":\"Spring Boot answer test\"}"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void authenticatedUserCanFetchOverviewSubmitAnswerReadHistoryAndDelete() throws Exception {
        UUID userId = UUID.randomUUID();
        UUID questionId = UUID.randomUUID();
        UUID submissionId = UUID.randomUUID();
        String token = tokenFor(userId, Role.CANDIDATE);

        InterviewQuestionResponse question = InterviewQuestionResponse.builder()
                .id(questionId)
                .category(InterviewCategory.SPRING_BOOT)
                .categoryLabel("Spring Boot")
                .role("Java & Spring Boot Developer")
                .difficulty("Medium")
                .question("How does @Transactional work?")
                .starContext("AOP proxy internals")
                .sampleAnswerPoints(List.of("JDK/CGLIB proxy", "Self-invocation caveat"))
                .aiEvaluationCriteria(List.of("Proxy Mechanism"))
                .practiced(true)
                .attemptCount(1)
                .build();

        InterviewOverviewResponse overview = InterviewOverviewResponse.builder()
                .aiAvailable(false)
                .practiceMode(EvaluationMode.STATIC_PRACTICE)
                .totalQuestions(18)
                .practicedQuestionCount(1)
                .totalSubmissions(1)
                .progressPercentage(6)
                .categoryProgress(List.of(
                        InterviewCategoryProgressResponse.builder()
                                .category(InterviewCategory.SPRING_BOOT)
                                .label("Spring Boot")
                                .totalQuestions(3)
                                .practicedQuestions(1)
                                .submissionCount(1)
                                .build()))
                .questions(List.of(question))
                .build();

        InterviewSubmissionResponse submission = InterviewSubmissionResponse.builder()
                .id(submissionId)
                .questionId(questionId)
                .questionText("How does @Transactional work?")
                .category(InterviewCategory.SPRING_BOOT)
                .categoryLabel("Spring Boot")
                .difficulty("Medium")
                .targetRole("Java & Spring Boot Developer")
                .answerText("Spring creates AOP proxies around public methods.")
                .wordCount(8)
                .practiceDurationSeconds(45)
                .evaluationMode(EvaluationMode.STATIC_PRACTICE)
                .aiScore(null)
                .rating("Static Practice Mode")
                .feedbackSummary("Saved in Static Question Practice Mode.")
                .submittedAt(Instant.now())
                .build();

        when(interviewPrepService.getOverview(eq(userId), isNull(), isNull(), isNull())).thenReturn(overview);
        when(interviewPrepService.getOverview(eq(userId), eq("Spring Boot"), isNull(), isNull())).thenReturn(overview);
        when(interviewPrepService.submitAnswer(eq(userId), any())).thenReturn(submission);
        when(interviewPrepService.getAnswerHistory(eq(userId), isNull())).thenReturn(List.of(submission));
        doNothing().when(interviewPrepService).deleteSubmission(userId, submissionId);

        mockMvc.perform(get("/api/interview/overview")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.aiAvailable").value(false))
                .andExpect(jsonPath("$.practiceMode").value("STATIC_PRACTICE"))
                .andExpect(jsonPath("$.questions[0].categoryLabel").value("Spring Boot"));

        mockMvc.perform(get("/api/interview/questions")
                        .queryParam("category", "Spring Boot")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(questionId.toString()));

        mockMvc.perform(post("/api/interview/answers")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "questionId": "%s",
                                  "answerText": "Spring creates AOP proxies around public methods.",
                                  "practiceDurationSeconds": 45,
                                  "useAi": false
                                }
                                """.formatted(questionId)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.evaluationMode").value("STATIC_PRACTICE"))
                .andExpect(jsonPath("$.aiScore").doesNotExist());

        mockMvc.perform(get("/api/interview/history")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(submissionId.toString()));

        mockMvc.perform(delete("/api/interview/history/" + submissionId)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isNoContent());
    }

    @Test
    void validationErrorsAndMissingSubmissionReturnCleanHttpStatuses() throws Exception {
        UUID userId = UUID.randomUUID();
        UUID missingId = UUID.randomUUID();
        String token = tokenFor(userId, Role.CANDIDATE);

        doThrow(new ResourceNotFoundException("Interview answer submission not found."))
                .when(interviewPrepService).deleteSubmission(userId, missingId);

        mockMvc.perform(post("/api/interview/answers")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"answerText\":\"short\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.questionId").exists())
                .andExpect(jsonPath("$.fieldErrors.answerText").exists());

        mockMvc.perform(delete("/api/interview/history/not-a-uuid")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").exists());

        mockMvc.perform(delete("/api/interview/history/" + missingId)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Interview answer submission not found."));
    }
}
