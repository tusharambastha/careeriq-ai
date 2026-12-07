package com.careeriq.controller;

import com.careeriq.config.CorsConfig;
import com.careeriq.config.SecurityConfig;
import com.careeriq.dto.RoadmapMilestoneResponse;
import com.careeriq.dto.RoadmapResponse;
import com.careeriq.dto.RoadmapTaskResponse;
import com.careeriq.entity.MilestoneStatus;
import com.careeriq.entity.Role;
import com.careeriq.entity.User;
import com.careeriq.exception.GlobalExceptionHandler;
import com.careeriq.exception.ResourceNotFoundException;
import com.careeriq.security.JwtAuthenticationFilter;
import com.careeriq.service.CareerRoadmapService;
import com.careeriq.service.GuestUserService;
import com.careeriq.service.JwtService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Collections;
import java.util.List;
import java.util.UUID;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = RoadmapController.class)
@Import({ SecurityConfig.class, JwtAuthenticationFilter.class, JwtService.class, GlobalExceptionHandler.class,
                CorsConfig.class })
@TestPropertySource(properties = {
                "app.jwt.secret=careeriq-test-jwt-secret-key-at-least-32-bytes",
                "app.jwt.expiration-ms=86400000"
})
class RoadmapControllerTest {

        @Autowired
        private MockMvc mockMvc;

        @Autowired
        private JwtService jwtService;

        @MockitoBean
        private CareerRoadmapService careerRoadmapService;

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
                                .fullName("Roadmap User")
                                .email("roadmap@example.com")
                                .password("hashed")
                                .role(role)
                                .build();
                return jwtService.generateToken(user);
        }

    @Test
    void guestUserCanAccessRoadmapEndpointsWithoutAuthentication() throws Exception {
        UUID guestId = UUID.randomUUID();
        stubUserIdResolution(guestId);

        RoadmapResponse response = RoadmapResponse.builder()
                .configured(true)
                .currentRole("Dev")
                .targetRole("Senior Dev")
                .overallProgress(0)
                .overallReadinessScore(40)
                .phases(Collections.emptyList())
                .skillGaps(Collections.emptyList())
                .build();

        when(careerRoadmapService.getRoadmapForUser(guestId)).thenReturn(response);
        when(careerRoadmapService.createOrResetRoadmap(eq(guestId), any())).thenReturn(response);

        mockMvc.perform(get("/api/roadmap"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.configured").value(true));

        mockMvc.perform(post("/api/roadmap")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"currentRole\":\"Dev\",\"targetRole\":\"Senior Dev\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.targetRole").value("Senior Dev"));
    }

        @Test
        void authenticatedUserCanCreateFetchAndUpdateRoadmap() throws Exception {
                UUID userId = UUID.randomUUID();
                UUID milestoneId = UUID.randomUUID();
                UUID taskId = UUID.randomUUID();
                String token = tokenFor(userId, Role.CANDIDATE);
        stubUserIdResolution(userId);

                RoadmapResponse unconfigured = RoadmapResponse.builder()
                                .configured(false)
                                .overallProgress(0)
                                .overallReadinessScore(0)
                                .phases(Collections.emptyList())
                                .skillGaps(Collections.emptyList())
                                .build();

                RoadmapTaskResponse taskResp = RoadmapTaskResponse.builder()
                                .id(taskId)
                                .taskOrder(1)
                                .title("Write integration tests")
                                .completed(true)
                                .build();

                RoadmapMilestoneResponse phaseResp = RoadmapMilestoneResponse.builder()
                                .id(milestoneId)
                                .phaseOrder(1)
                                .number("01")
                                .title("Backend & API Foundations")
                                .description("Solidify APIs")
                                .duration("4 weeks")
                                .status(MilestoneStatus.COMPLETED)
                                .progress(100)
                                .skillsGained(List.of("Java", "Spring Boot"))
                                .completedTaskCount(1)
                                .totalTaskCount(1)
                                .tasks(List.of(taskResp))
                                .build();

                RoadmapResponse configured = RoadmapResponse.builder()
                                .id(UUID.randomUUID())
                                .configured(true)
                                .currentRole("Junior Java Developer")
                                .targetRole("Senior Backend Engineer")
                                .estimatedTimeToAchieve("6 — 12 Months")
                                .overallProgress(100)
                                .overallReadinessScore(85)
                                .completedMilestones(1)
                                .totalMilestones(1)
                                .completedTasks(1)
                                .totalTasks(1)
                                .phases(List.of(phaseResp))
                                .skillGaps(Collections.emptyList())
                                .build();

                when(careerRoadmapService.getRoadmapForUser(userId)).thenReturn(unconfigured);
                when(careerRoadmapService.createOrResetRoadmap(eq(userId), any())).thenReturn(configured);
                when(careerRoadmapService.updateGoals(eq(userId), any())).thenReturn(configured);
                when(careerRoadmapService.updateTask(eq(userId), eq(taskId), any())).thenReturn(configured);
                when(careerRoadmapService.deleteMilestone(userId, milestoneId)).thenReturn(unconfigured);

                mockMvc.perform(get("/api/roadmap")
                                .header("Authorization", "Bearer " + token))
                                .andExpect(status().isOk())
                                .andExpect(jsonPath("$.configured").value(false))
                                .andExpect(jsonPath("$.overallProgress").value(0));

                mockMvc.perform(post("/api/roadmap")
                                .header("Authorization", "Bearer " + token)
                                .contentType(MediaType.APPLICATION_JSON)
                                .content("""
                                                {
                                                  "currentRole": "Junior Java Developer",
                                                  "targetRole": "Senior Backend Engineer",
                                                  "estimatedTimeToAchieve": "6 — 12 Months",
                                                  "useStarterMilestones": true
                                                }
                                                """))
                                .andExpect(status().isCreated())
                                .andExpect(jsonPath("$.configured").value(true))
                                .andExpect(jsonPath("$.targetRole").value("Senior Backend Engineer"))
                                .andExpect(jsonPath("$.phases[0].tasks[0].completed").value(true));

                mockMvc.perform(put("/api/roadmap/goals")
                                .header("Authorization", "Bearer " + token)
                                .contentType(MediaType.APPLICATION_JSON)
                                .content("""
                                                {
                                                  "currentRole": "Junior Java Developer",
                                                  "targetRole": "Senior Backend Engineer",
                                                  "estimatedTimeToAchieve": "9 Months"
                                                }
                                                """))
                                .andExpect(status().isOk())
                                .andExpect(jsonPath("$.configured").value(true));

                mockMvc.perform(patch("/api/roadmap/tasks/" + taskId)
                                .header("Authorization", "Bearer " + token)
                                .contentType(MediaType.APPLICATION_JSON)
                                .content("{\"completed\":true}"))
                                .andExpect(status().isOk())
                                .andExpect(jsonPath("$.completedTasks").value(1));

                mockMvc.perform(delete("/api/roadmap/milestones/" + milestoneId)
                                .header("Authorization", "Bearer " + token))
                                .andExpect(status().isOk())
                                .andExpect(jsonPath("$.configured").value(false));
        }

        @Test
        void validationAndNotFoundAndMalformedUuidReturnCleanErrors() throws Exception {
                UUID userId = UUID.randomUUID();
                UUID missingTaskId = UUID.randomUUID();
                String token = tokenFor(userId, Role.CANDIDATE);
        stubUserIdResolution(userId);

                when(careerRoadmapService.updateTask(eq(userId), eq(missingTaskId), any()))
                                .thenThrow(new ResourceNotFoundException("Learning task not found."));

                mockMvc.perform(post("/api/roadmap")
                                .header("Authorization", "Bearer " + token)
                                .contentType(MediaType.APPLICATION_JSON)
                                .content("{\"currentRole\":\"  \",\"targetRole\":\"\"}"))
                                .andExpect(status().isBadRequest())
                                .andExpect(jsonPath("$.fieldErrors.currentRole").exists())
                                .andExpect(jsonPath("$.fieldErrors.targetRole").exists());

                mockMvc.perform(patch("/api/roadmap/tasks/not-a-valid-uuid")
                                .header("Authorization", "Bearer " + token)
                                .contentType(MediaType.APPLICATION_JSON)
                                .content("{\"completed\":true}"))
                                .andExpect(status().isBadRequest())
                                .andExpect(jsonPath("$.message").exists());

                mockMvc.perform(patch("/api/roadmap/tasks/" + missingTaskId)
                                .header("Authorization", "Bearer " + token)
                                .contentType(MediaType.APPLICATION_JSON)
                                .content("{\"completed\":true}"))
                                .andExpect(status().isNotFound())
                                .andExpect(jsonPath("$.message").value("Learning task not found."));
        }
}
