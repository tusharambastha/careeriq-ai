package com.careeriq.service;

import com.careeriq.dto.CreateMilestoneRequest;
import com.careeriq.dto.CreateRoadmapRequest;
import com.careeriq.dto.CreateRoadmapTaskRequest;
import com.careeriq.dto.RoadmapResponse;
import com.careeriq.dto.RoadmapSkillGapDto;
import com.careeriq.dto.UpdateMilestoneRequest;
import com.careeriq.dto.UpdateRoadmapTaskRequest;
import com.careeriq.entity.CareerRoadmap;
import com.careeriq.entity.MilestoneStatus;
import com.careeriq.entity.ResumeAnalysis;
import com.careeriq.entity.RoadmapMilestone;
import com.careeriq.entity.RoadmapTask;
import com.careeriq.entity.Role;
import com.careeriq.entity.User;
import com.careeriq.exception.ResourceNotFoundException;
import com.careeriq.repository.CareerRoadmapRepository;
import com.careeriq.repository.ResumeAnalysisRepository;
import com.careeriq.repository.RoadmapMilestoneRepository;
import com.careeriq.repository.RoadmapTaskRepository;
import com.careeriq.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Instant;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CareerRoadmapServiceTest {

    @Mock
    private CareerRoadmapRepository careerRoadmapRepository;
    @Mock
    private RoadmapMilestoneRepository milestoneRepository;
    @Mock
    private RoadmapTaskRepository taskRepository;
    @Mock
    private UserRepository userRepository;
    @Mock
    private ResumeAnalysisRepository resumeAnalysisRepository;

    @InjectMocks
    private CareerRoadmapService careerRoadmapService;

    @Test
    void getRoadmapReturnsUnconfiguredZeroProgressWhenNoneSaved() {
        UUID userId = UUID.randomUUID();
        User user = User.builder().id(userId).fullName("Riya").email("riya@example.com").role(Role.CANDIDATE).build();
        ResumeAnalysis resume = ResumeAnalysis.builder()
                .id(UUID.randomUUID())
                .user(user)
                .fileName("riya-resume.pdf")
                .skillsDetected(List.of("Java", "Spring Boot"))
                .build();

        when(userRepository.findById(userId)).thenReturn(Optional.of(user));
        when(resumeAnalysisRepository.findTop10ByUserIdOrderByCreatedAtDesc(userId)).thenReturn(List.of(resume));
        when(careerRoadmapRepository.findByUserId(userId)).thenReturn(Optional.empty());

        RoadmapResponse response = careerRoadmapService.getRoadmapForUser(userId);

        assertThat(response.isConfigured()).isFalse();
        assertThat(response.getOverallProgress()).isZero();
        assertThat(response.getOverallReadinessScore()).isZero();
        assertThat(response.getPhases()).isEmpty();
        assertThat(response.getBasedOnResumeFileName()).isEqualTo("riya-resume.pdf");
        assertThat(response.getDetectedResumeSkills()).containsExactly("Java", "Spring Boot");
    }

    @Test
    void createOrResetRoadmapInitializesAtZeroCompletionWithoutFakeProgress() {
        UUID userId = UUID.randomUUID();
        UUID roadmapId = UUID.randomUUID();
        User user = User.builder().id(userId).fullName("Riya").email("riya@example.com").role(Role.CANDIDATE).build();

        when(userRepository.findById(userId)).thenReturn(Optional.of(user));
        when(resumeAnalysisRepository.findTop10ByUserIdOrderByCreatedAtDesc(userId)).thenReturn(Collections.emptyList());
        when(careerRoadmapRepository.findByUserId(userId)).thenReturn(Optional.empty());
        when(careerRoadmapRepository.saveAndFlush(any(CareerRoadmap.class))).thenAnswer(inv -> {
            CareerRoadmap rm = inv.getArgument(0);
            if (rm.getId() == null) {
                rm.setId(roadmapId);
            }
            for (RoadmapMilestone m : rm.getMilestones()) {
                if (m.getId() == null) {
                    m.setId(UUID.randomUUID());
                }
                for (RoadmapTask t : m.getTasks()) {
                    if (t.getId() == null) {
                        t.setId(UUID.randomUUID());
                    }
                }
            }
            rm.setUpdatedAt(Instant.now());
            when(milestoneRepository.findByRoadmapIdOrderByPhaseOrderAsc(roadmapId)).thenReturn(rm.getMilestones());
            List<RoadmapTask> allTasks = rm.getMilestones().stream().flatMap(m -> m.getTasks().stream()).toList();
            when(taskRepository.findByMilestoneRoadmapIdOrderByTaskOrderAsc(roadmapId)).thenReturn(allTasks);
            return rm;
        });

        CreateRoadmapRequest request = CreateRoadmapRequest.builder()
                .currentRole("Junior Developer")
                .targetRole("Senior Java Backend Engineer")
                .currentSalaryMedian("$90,000")
                .targetSalaryMedian("$145,000")
                .estimatedTimeToAchieve("6 — 9 Months")
                .useStarterMilestones(true)
                .build();

        RoadmapResponse response = careerRoadmapService.createOrResetRoadmap(userId, request);

        assertThat(response.isConfigured()).isTrue();
        assertThat(response.getOverallProgress()).isZero();
        assertThat(response.getOverallReadinessScore()).isZero();
        assertThat(response.getCompletedMilestones()).isZero();
        assertThat(response.getCompletedTasks()).isZero();
        assertThat(response.getTotalMilestones()).isEqualTo(3);
        assertThat(response.getPhases().get(0).getStatus()).isEqualTo(MilestoneStatus.IN_PROGRESS);
        assertThat(response.getPhases().get(1).getStatus()).isEqualTo(MilestoneStatus.UPCOMING);
        assertThat(response.getPhases()).allSatisfy(p -> assertThat(p.getProgress()).isZero());
    }

    @Test
    void toggleTaskRecalculatesMilestoneProgressAndPromotesNextMilestone() {
        UUID userId = UUID.randomUUID();
        UUID roadmapId = UUID.randomUUID();
        UUID phase1Id = UUID.randomUUID();
        UUID phase2Id = UUID.randomUUID();
        UUID task1Id = UUID.randomUUID();
        UUID task2Id = UUID.randomUUID();

        User user = User.builder().id(userId).fullName("Riya").email("riya@example.com").role(Role.CANDIDATE).build();
        CareerRoadmap roadmap = CareerRoadmap.builder()
                .id(roadmapId)
                .user(user)
                .currentRole("Junior Dev")
                .targetRole("Backend Engineer")
                .estimatedTimeToAchieve("6 Months")
                .skillGaps(List.of(RoadmapSkillGapDto.builder().skill("Java").current(0).required(90).importance("Critical").build()))
                .milestones(new ArrayList<>())
                .build();

        RoadmapMilestone phase1 = RoadmapMilestone.builder()
                .id(phase1Id)
                .roadmap(roadmap)
                .phaseOrder(1)
                .title("APIs")
                .description("Build APIs")
                .duration("4 weeks")
                .status(MilestoneStatus.IN_PROGRESS)
                .progress(0)
                .skillsGained(List.of("Java"))
                .tasks(new ArrayList<>())
                .build();

        RoadmapMilestone phase2 = RoadmapMilestone.builder()
                .id(phase2Id)
                .roadmap(roadmap)
                .phaseOrder(2)
                .title("Observability")
                .description("Metrics & logs")
                .duration("4 weeks")
                .status(MilestoneStatus.UPCOMING)
                .progress(0)
                .skillsGained(List.of("Tracing"))
                .tasks(new ArrayList<>())
                .build();

        RoadmapTask task1 = RoadmapTask.builder().id(task1Id).milestone(phase1).taskOrder(1).title("Task 1").completed(false).build();
        RoadmapTask task2 = RoadmapTask.builder().id(task2Id).milestone(phase1).taskOrder(2).title("Task 2").completed(false).build();
        phase1.getTasks().addAll(List.of(task1, task2));
        roadmap.getMilestones().addAll(List.of(phase1, phase2));

        when(resumeAnalysisRepository.findTop10ByUserIdOrderByCreatedAtDesc(userId)).thenReturn(Collections.emptyList());
        when(taskRepository.findByIdAndMilestoneRoadmapUserId(task1Id, userId)).thenReturn(Optional.of(task1));
        when(taskRepository.findByIdAndMilestoneRoadmapUserId(task2Id, userId)).thenReturn(Optional.of(task2));
        when(taskRepository.findByMilestoneIdOrderByTaskOrderAsc(phase1Id)).thenReturn(List.of(task1, task2));
        when(milestoneRepository.findByRoadmapIdOrderByPhaseOrderAsc(roadmapId)).thenReturn(List.of(phase1, phase2));
        when(taskRepository.findByMilestoneRoadmapIdOrderByTaskOrderAsc(roadmapId)).thenReturn(List.of(task1, task2));

        RoadmapResponse afterFirst = careerRoadmapService.updateTask(
                userId, task1Id, UpdateRoadmapTaskRequest.builder().completed(true).build());
        assertThat(afterFirst.getPhases().get(0).getProgress()).isEqualTo(50);
        assertThat(afterFirst.getPhases().get(0).getStatus()).isEqualTo(MilestoneStatus.IN_PROGRESS);
        assertThat(afterFirst.getCompletedTasks()).isEqualTo(1);
        assertThat(afterFirst.getOverallProgress()).isEqualTo(25);

        RoadmapResponse afterSecond = careerRoadmapService.updateTask(
                userId, task2Id, UpdateRoadmapTaskRequest.builder().completed(true).build());
        assertThat(afterSecond.getPhases().get(0).getProgress()).isEqualTo(100);
        assertThat(afterSecond.getPhases().get(0).getStatus()).isEqualTo(MilestoneStatus.COMPLETED);
        assertThat(afterSecond.getPhases().get(1).getStatus()).isEqualTo(MilestoneStatus.IN_PROGRESS);
        assertThat(afterSecond.getCompletedMilestones()).isEqualTo(1);
        assertThat(afterSecond.getOverallProgress()).isEqualTo(50);
        assertThat(afterSecond.getOverallReadinessScore()).isPositive();
    }

    @Test
    void markMilestoneCompleteUpdatesTasksAndRejectsNonOwnerAccess() {
        UUID ownerId = UUID.randomUUID();
        UUID otherUserId = UUID.randomUUID();
        UUID roadmapId = UUID.randomUUID();
        UUID milestoneId = UUID.randomUUID();
        UUID taskId = UUID.randomUUID();

        User owner = User.builder().id(ownerId).fullName("Owner").email("owner@example.com").role(Role.CANDIDATE).build();
        CareerRoadmap roadmap = CareerRoadmap.builder()
                .id(roadmapId)
                .user(owner)
                .currentRole("Dev")
                .targetRole("Senior Dev")
                .estimatedTimeToAchieve("6 Months")
                .skillGaps(Collections.emptyList())
                .milestones(new ArrayList<>())
                .build();
        RoadmapMilestone milestone = RoadmapMilestone.builder()
                .id(milestoneId)
                .roadmap(roadmap)
                .phaseOrder(1)
                .title("Core Java")
                .description("Concurrency and JVM")
                .duration("4 weeks")
                .status(MilestoneStatus.IN_PROGRESS)
                .progress(0)
                .skillsGained(List.of("Java"))
                .tasks(new ArrayList<>())
                .build();
        RoadmapTask task = RoadmapTask.builder().id(taskId).milestone(milestone).taskOrder(1).title("Study JVM").completed(false).build();
        milestone.getTasks().add(task);
        roadmap.getMilestones().add(milestone);

        when(resumeAnalysisRepository.findTop10ByUserIdOrderByCreatedAtDesc(ownerId)).thenReturn(Collections.emptyList());
        when(milestoneRepository.findByIdAndRoadmapUserId(milestoneId, ownerId)).thenReturn(Optional.of(milestone));
        when(milestoneRepository.findByIdAndRoadmapUserId(milestoneId, otherUserId)).thenReturn(Optional.empty());
        when(taskRepository.findByMilestoneIdOrderByTaskOrderAsc(milestoneId)).thenReturn(List.of(task));
        when(milestoneRepository.findByRoadmapIdOrderByPhaseOrderAsc(roadmapId)).thenReturn(List.of(milestone));
        when(taskRepository.findByMilestoneRoadmapIdOrderByTaskOrderAsc(roadmapId)).thenReturn(List.of(task));

        RoadmapResponse completed = careerRoadmapService.updateMilestone(
                ownerId, milestoneId, UpdateMilestoneRequest.builder().status(MilestoneStatus.COMPLETED).build());
        assertThat(completed.getPhases().get(0).getProgress()).isEqualTo(100);
        assertThat(completed.getPhases().get(0).getTasks().get(0).isCompleted()).isTrue();

        assertThatThrownBy(() -> careerRoadmapService.updateMilestone(
                otherUserId, milestoneId, UpdateMilestoneRequest.builder().status(MilestoneStatus.COMPLETED).build()))
                .isInstanceOf(ResourceNotFoundException.class);
    }

    @Test
    void addMilestoneAndAddTaskPersistAndUpdateProgress() {
        UUID userId = UUID.randomUUID();
        UUID roadmapId = UUID.randomUUID();
        UUID milestoneId = UUID.randomUUID();

        User user = User.builder().id(userId).fullName("Riya").email("riya@example.com").role(Role.CANDIDATE).build();
        CareerRoadmap roadmap = CareerRoadmap.builder()
                .id(roadmapId)
                .user(user)
                .currentRole("Dev")
                .targetRole("Architect")
                .estimatedTimeToAchieve("12 Months")
                .skillGaps(Collections.emptyList())
                .milestones(new ArrayList<>())
                .build();
        RoadmapMilestone createdMilestone = RoadmapMilestone.builder()
                .id(milestoneId)
                .roadmap(roadmap)
                .phaseOrder(1)
                .title("Redis Caching")
                .description("Master cache invalidation")
                .duration("3 weeks")
                .status(MilestoneStatus.IN_PROGRESS)
                .progress(0)
                .skillsGained(List.of("Redis"))
                .tasks(new ArrayList<>())
                .build();

        when(userRepository.findById(userId)).thenReturn(Optional.of(user));
        when(careerRoadmapRepository.findByUserId(userId)).thenReturn(Optional.of(roadmap));
        when(resumeAnalysisRepository.findTop10ByUserIdOrderByCreatedAtDesc(userId)).thenReturn(Collections.emptyList());
        when(milestoneRepository.findByRoadmapIdOrderByPhaseOrderAsc(roadmapId))
                .thenReturn(Collections.<RoadmapMilestone>emptyList())
                .thenReturn(List.of(createdMilestone));
        when(milestoneRepository.saveAndFlush(any(RoadmapMilestone.class))).thenReturn(createdMilestone);
        when(taskRepository.findByMilestoneRoadmapIdOrderByTaskOrderAsc(roadmapId)).thenReturn(Collections.emptyList());

        RoadmapResponse afterAddMilestone = careerRoadmapService.addMilestone(userId, CreateMilestoneRequest.builder()
                .title("Redis Caching")
                .description("Master cache invalidation")
                .duration("3 weeks")
                .skillsGained(List.of("Redis"))
                .build());
        assertThat(afterAddMilestone.getTotalMilestones()).isEqualTo(1);

        when(milestoneRepository.findByIdAndRoadmapUserId(milestoneId, userId)).thenReturn(Optional.of(createdMilestone));
        RoadmapTask newTask = RoadmapTask.builder().id(UUID.randomUUID()).milestone(createdMilestone).taskOrder(1).title("Benchmark TTL").completed(false).build();
        when(taskRepository.findByMilestoneIdOrderByTaskOrderAsc(milestoneId))
                .thenReturn(Collections.<RoadmapTask>emptyList())
                .thenReturn(List.of(newTask));
        when(taskRepository.findByMilestoneRoadmapIdOrderByTaskOrderAsc(roadmapId)).thenReturn(List.of(newTask));

        RoadmapResponse afterAddTask = careerRoadmapService.addTask(
                userId, milestoneId, CreateRoadmapTaskRequest.builder().title("Benchmark TTL").build());
        assertThat(afterAddTask.getTotalTasks()).isEqualTo(1);
    }
}
