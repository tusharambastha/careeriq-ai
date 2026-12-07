package com.careeriq.controller;

import com.careeriq.config.CorsConfig;
import com.careeriq.config.SecurityConfig;
import com.careeriq.dto.JobListingResponse;
import com.careeriq.dto.JobMatchSummaryResponse;
import com.careeriq.entity.Role;
import com.careeriq.entity.User;
import com.careeriq.exception.ForbiddenOperationException;
import com.careeriq.exception.GlobalExceptionHandler;
import com.careeriq.security.JwtAuthenticationFilter;
import com.careeriq.service.GuestUserService;
import com.careeriq.service.JobMatchingService;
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
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = JobController.class)
@Import({SecurityConfig.class, JwtAuthenticationFilter.class, JwtService.class, GlobalExceptionHandler.class, CorsConfig.class})
@TestPropertySource(properties = {
        "app.jwt.secret=careeriq-test-jwt-secret-key-at-least-32-bytes",
        "app.jwt.expiration-ms=86400000"
})
class JobControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JwtService jwtService;

    @MockitoBean
    private JobMatchingService jobMatchingService;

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

    private String tokenFor(UUID userId, Role role) {
        User user = User.builder()
                .id(userId)
                .fullName("Test User")
                .email("user@example.com")
                .password("hashed")
                .role(role)
                .build();
        return jwtService.generateToken(user);
    }

    @Test
    void guestUserCanListAndMatchJobsWithoutAuthentication() throws Exception {
        UUID guestId = UUID.randomUUID();
        stubUserIdResolution(guestId);

        JobListingResponse job = JobListingResponse.builder()
                .id(UUID.randomUUID())
                .title("Full Stack Developer")
                .company("Razorpay")
                .location("Bengaluru, IN")
                .remoteType("Hybrid")
                .salaryRange("₹8–16 LPA")
                .experienceLevel("Mid (2-4 yrs)")
                .description("Build scalable APIs")
                .requiredSkills(List.of("Java", "Spring Boot"))
                .matchScore(90)
                .build();

        when(jobMatchingService.listJobsForUser(guestId)).thenReturn(List.of(job));
        when(jobMatchingService.matchJobsForUser(eq(guestId), any())).thenReturn(
                JobMatchSummaryResponse.builder()
                        .jobs(List.of(job))
                        .skillsUsed(List.of("Java", "Spring Boot"))
                        .matchSource("SKILL_OVERLAP")
                        .build()
        );

        mockMvc.perform(get("/api/jobs"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].company").value("Razorpay"));

        mockMvc.perform(post("/api/jobs/match")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.jobs[0].matchScore").value(90));
    }

    @Test
    void authenticatedUserCanListAndMatchJobs() throws Exception {
        UUID userId = UUID.randomUUID();
        String token = tokenFor(userId, Role.CANDIDATE);
        stubUserIdResolution(userId);

        JobListingResponse job = JobListingResponse.builder()
                .id(UUID.randomUUID())
                .title("Java & Spring Boot Developer")
                .company("CareerIQ")
                .location("Remote")
                .remoteType("Remote")
                .salaryRange("$100k")
                .experienceLevel("Mid")
                .description("Java Spring Boot")
                .requiredSkills(List.of("Java", "Spring Boot"))
                .matchScore(95)
                .matchedSkills(List.of("Java", "Spring Boot"))
                .missingSkills(List.of())
                .matchSource("SKILL_OVERLAP")
                .build();

        when(jobMatchingService.listJobsForUser(userId)).thenReturn(List.of(job));
        when(jobMatchingService.matchJobsForUser(eq(userId), any())).thenReturn(
                JobMatchSummaryResponse.builder()
                        .jobs(List.of(job))
                        .skillsUsed(List.of("Java", "Spring Boot"))
                        .matchSource("SKILL_OVERLAP")
                        .matchedAt(Instant.now())
                        .build()
        );

        mockMvc.perform(get("/api/jobs")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].title").value("Java & Spring Boot Developer"))
                .andExpect(jsonPath("$[0].matchScore").value(95));

        mockMvc.perform(post("/api/jobs/match")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"skills\":[\"Java\",\"Spring Boot\"]}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.matchSource").value("SKILL_OVERLAP"))
                .andExpect(jsonPath("$.jobs[0].matchScore").value(95));
    }

    @Test
    void candidateForbiddenFromCreatingJob() throws Exception {
        UUID userId = UUID.randomUUID();
        String token = tokenFor(userId, Role.CANDIDATE);
        stubUserIdResolution(userId);

        when(jobMatchingService.createJob(eq(userId), any()))
                .thenThrow(new ForbiddenOperationException("Only recruiter accounts can publish new job postings."));

        String body = """
                {
                  "title": "Dev",
                  "company": "Acme",
                  "location": "Remote",
                  "remoteType": "Remote",
                  "salaryRange": "$100k",
                  "experienceLevel": "Mid",
                  "description": "Build APIs",
                  "requiredSkills": ["Java"]
                }
                """;

        mockMvc.perform(post("/api/jobs")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.status").value(403));
    }
}
