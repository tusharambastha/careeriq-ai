package com.careeriq.service;

import com.careeriq.dto.CreateMilestoneRequest;
import com.careeriq.dto.CreateRoadmapRequest;
import com.careeriq.dto.CreateRoadmapTaskRequest;
import com.careeriq.dto.RoadmapMilestoneResponse;
import com.careeriq.dto.RoadmapResponse;
import com.careeriq.dto.RoadmapSkillGapDto;
import com.careeriq.dto.RoadmapTaskResponse;
import com.careeriq.dto.UpdateMilestoneRequest;
import com.careeriq.dto.UpdateRoadmapGoalsRequest;
import com.careeriq.dto.UpdateRoadmapTaskRequest;
import com.careeriq.entity.CareerRoadmap;
import com.careeriq.entity.MilestoneStatus;
import com.careeriq.entity.ResumeAnalysis;
import com.careeriq.entity.RoadmapMilestone;
import com.careeriq.entity.RoadmapTask;
import com.careeriq.entity.User;
import com.careeriq.exception.BadRequestException;
import com.careeriq.exception.ResourceNotFoundException;
import com.careeriq.repository.CareerRoadmapRepository;
import com.careeriq.repository.ResumeAnalysisRepository;
import com.careeriq.repository.RoadmapMilestoneRepository;
import com.careeriq.repository.RoadmapTaskRepository;
import com.careeriq.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.ArrayList;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;
import java.util.regex.Pattern;

@Service
@RequiredArgsConstructor
public class CareerRoadmapService {

    private static final String DEFAULT_TIMEFRAME = "6 — 12 Months";

    private final CareerRoadmapRepository careerRoadmapRepository;
    private final RoadmapMilestoneRepository milestoneRepository;
    private final RoadmapTaskRepository taskRepository;
    private final UserRepository userRepository;
    private final ResumeAnalysisRepository resumeAnalysisRepository;

    @Transactional(readOnly = true)
    public RoadmapResponse getRoadmapForUser(UUID userId) {
        findUser(userId);
        ResumeAnalysis latestResume = findLatestResume(userId);
        List<String> detectedSkills = extractDetectedSkills(latestResume);

        return careerRoadmapRepository.findByUserId(userId)
                .map(roadmap -> buildResponse(roadmap, detectedSkills))
                .orElseGet(() -> RoadmapResponse.builder()
                        .configured(false)
                        .basedOnResumeFileName(latestResume != null ? latestResume.getFileName() : null)
                        .detectedResumeSkills(detectedSkills)
                        .overallProgress(0)
                        .overallReadinessScore(0)
                        .completedMilestones(0)
                        .totalMilestones(0)
                        .completedTasks(0)
                        .totalTasks(0)
                        .phases(Collections.emptyList())
                        .skillGaps(Collections.emptyList())
                        .build());
    }

    @Transactional
    public RoadmapResponse createOrResetRoadmap(UUID userId, CreateRoadmapRequest request) {
        User user = findUser(userId);
        ResumeAnalysis latestResume = findLatestResume(userId);
        List<String> detectedSkills = extractDetectedSkills(latestResume);

        String currentRole = requireNonBlank(request.getCurrentRole(), "Current role is required");
        String targetRole = requireNonBlank(request.getTargetRole(), "Target role is required");
        String timeframe = defaultIfBlank(request.getEstimatedTimeToAchieve(), DEFAULT_TIMEFRAME);

        CareerRoadmap roadmap = careerRoadmapRepository.findByUserId(userId)
                .orElseGet(() -> CareerRoadmap.builder().user(user).build());

        if (roadmap.getId() != null) {
            roadmap.getMilestones().clear();
            careerRoadmapRepository.saveAndFlush(roadmap);
        }

        roadmap.setCurrentRole(currentRole);
        roadmap.setTargetRole(targetRole);
        roadmap.setCurrentSalaryMedian(trimToNull(request.getCurrentSalaryMedian()));
        roadmap.setTargetSalaryMedian(trimToNull(request.getTargetSalaryMedian()));
        roadmap.setEstimatedTimeToAchieve(timeframe);
        roadmap.setBasedOnResumeFileName(latestResume != null ? latestResume.getFileName() : null);

        List<MilestoneTemplate> templates = resolveMilestonesForCreation(request, targetRole);
        List<RoadmapMilestone> entities = new ArrayList<>();
        for (int i = 0; i < templates.size(); i++) {
            MilestoneTemplate tpl = templates.get(i);
            RoadmapMilestone milestone = RoadmapMilestone.builder()
                    .roadmap(roadmap)
                    .phaseOrder(i + 1)
                    .title(tpl.title())
                    .description(tpl.description())
                    .duration(tpl.duration())
                    .status(i == 0 ? MilestoneStatus.IN_PROGRESS : MilestoneStatus.UPCOMING)
                    .progress(0)
                    .skillsGained(new ArrayList<>(tpl.skillsGained()))
                    .verifiedCredentials(tpl.verifiedCredentials())
                    .build();

            List<RoadmapTask> taskEntities = new ArrayList<>();
            for (int t = 0; t < tpl.tasks().size(); t++) {
                taskEntities.add(RoadmapTask.builder()
                        .milestone(milestone)
                        .taskOrder(t + 1)
                        .title(tpl.tasks().get(t))
                        .completed(false)
                        .build());
            }
            milestone.setTasks(taskEntities);
            entities.add(milestone);
        }
        roadmap.getMilestones().addAll(entities);
        roadmap.setSkillGaps(buildSkillGaps(targetRole, entities, detectedSkills));

        CareerRoadmap saved = careerRoadmapRepository.saveAndFlush(roadmap);
        return buildResponse(saved, detectedSkills);
    }

    @Transactional
    public RoadmapResponse updateGoals(UUID userId, UpdateRoadmapGoalsRequest request) {
        CareerRoadmap roadmap = findRoadmapByUser(userId);
        roadmap.setCurrentRole(requireNonBlank(request.getCurrentRole(), "Current role is required"));
        roadmap.setTargetRole(requireNonBlank(request.getTargetRole(), "Target role is required"));
        roadmap.setCurrentSalaryMedian(trimToNull(request.getCurrentSalaryMedian()));
        roadmap.setTargetSalaryMedian(trimToNull(request.getTargetSalaryMedian()));
        roadmap.setEstimatedTimeToAchieve(requireNonBlank(request.getEstimatedTimeToAchieve(), "Estimated timeframe is required"));

        CareerRoadmap saved = careerRoadmapRepository.saveAndFlush(roadmap);
        return buildResponse(saved, extractDetectedSkills(findLatestResume(userId)));
    }

    @Transactional
    public RoadmapResponse addMilestone(UUID userId, CreateMilestoneRequest request) {
        CareerRoadmap roadmap = findRoadmapByUser(userId);
        List<RoadmapMilestone> existing = milestoneRepository.findByRoadmapIdOrderByPhaseOrderAsc(roadmap.getId());

        int nextOrder = existing.size() + 1;
        MilestoneStatus initialStatus = existing.stream()
                .anyMatch(m -> m.getStatus() == MilestoneStatus.IN_PROGRESS)
                ? MilestoneStatus.UPCOMING
                : MilestoneStatus.IN_PROGRESS;

        RoadmapMilestone milestone = RoadmapMilestone.builder()
                .roadmap(roadmap)
                .phaseOrder(nextOrder)
                .title(requireNonBlank(request.getTitle(), "Milestone title is required"))
                .description(requireNonBlank(request.getDescription(), "Milestone description is required"))
                .duration(defaultIfBlank(request.getDuration(), "4 weeks"))
                .status(initialStatus)
                .progress(0)
                .skillsGained(cleanList(request.getSkillsGained()))
                .verifiedCredentials(trimToNull(request.getVerifiedCredentials()))
                .build();

        List<String> taskTitles = cleanList(request.getTasks());
        List<RoadmapTask> taskEntities = new ArrayList<>();
        for (int i = 0; i < taskTitles.size(); i++) {
            taskEntities.add(RoadmapTask.builder()
                    .milestone(milestone)
                    .taskOrder(i + 1)
                    .title(taskTitles.get(i))
                    .completed(false)
                    .build());
        }
        milestone.setTasks(taskEntities);

        milestoneRepository.saveAndFlush(milestone);
        return buildResponse(roadmap, extractDetectedSkills(findLatestResume(userId)));
    }

    @Transactional
    public RoadmapResponse updateMilestone(UUID userId, UUID milestoneId, UpdateMilestoneRequest request) {
        RoadmapMilestone milestone = milestoneRepository.findByIdAndRoadmapUserId(milestoneId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Roadmap milestone not found."));

        if (request == null) {
            throw new BadRequestException("Milestone update payload is required.");
        }

        if (request.getTitle() != null && !request.getTitle().isBlank()) {
            milestone.setTitle(request.getTitle().trim());
        }
        if (request.getDescription() != null && !request.getDescription().isBlank()) {
            milestone.setDescription(request.getDescription().trim());
        }
        if (request.getDuration() != null && !request.getDuration().isBlank()) {
            milestone.setDuration(request.getDuration().trim());
        }
        if (request.getVerifiedCredentials() != null) {
            milestone.setVerifiedCredentials(trimToNull(request.getVerifiedCredentials()));
        }

        List<RoadmapTask> tasks = taskRepository.findByMilestoneIdOrderByTaskOrderAsc(milestoneId);
        if (request.getStatus() != null) {
            MilestoneStatus nextStatus = request.getStatus();
            milestone.setStatus(nextStatus);
            if (nextStatus == MilestoneStatus.COMPLETED) {
                milestone.setProgress(100);
                Instant now = Instant.now();
                for (RoadmapTask task : tasks) {
                    if (!task.isCompleted()) {
                        task.setCompleted(true);
                        task.setCompletedAt(now);
                    }
                }
                promoteNextMilestoneIfNeeded(milestone.getRoadmap().getId(), milestone.getPhaseOrder());
            } else if (nextStatus == MilestoneStatus.IN_PROGRESS && request.getProgress() == null) {
                if (!tasks.isEmpty() && milestone.getProgress() != null && milestone.getProgress() == 100) {
                    for (RoadmapTask task : tasks) {
                        task.setCompleted(false);
                        task.setCompletedAt(null);
                    }
                    milestone.setProgress(0);
                }
            } else if (nextStatus == MilestoneStatus.LOCKED || nextStatus == MilestoneStatus.UPCOMING) {
                if (tasks.isEmpty() && request.getProgress() == null) {
                    milestone.setProgress(0);
                }
            }
        }

        if (request.getProgress() != null) {
            int bounded = Math.max(0, Math.min(100, request.getProgress()));
            milestone.setProgress(bounded);
            if (bounded == 100 && request.getStatus() == null) {
                milestone.setStatus(MilestoneStatus.COMPLETED);
            }
        }

        milestoneRepository.saveAndFlush(milestone);
        return buildResponse(milestone.getRoadmap(), extractDetectedSkills(findLatestResume(userId)));
    }

    @Transactional
    public RoadmapResponse deleteMilestone(UUID userId, UUID milestoneId) {
        RoadmapMilestone milestone = milestoneRepository.findByIdAndRoadmapUserId(milestoneId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Roadmap milestone not found."));

        CareerRoadmap roadmap = milestone.getRoadmap();
        UUID roadmapId = roadmap.getId();
        roadmap.getMilestones().removeIf(m -> milestoneId.equals(m.getId()));
        milestoneRepository.delete(milestone);
        milestoneRepository.flush();

        List<RoadmapMilestone> remaining = milestoneRepository.findByRoadmapIdOrderByPhaseOrderAsc(roadmapId);
        for (int i = 0; i < remaining.size(); i++) {
            remaining.get(i).setPhaseOrder(i + 1);
        }
        milestoneRepository.saveAllAndFlush(remaining);

        return buildResponse(roadmap, extractDetectedSkills(findLatestResume(userId)));
    }

    @Transactional
    public RoadmapResponse addTask(UUID userId, UUID milestoneId, CreateRoadmapTaskRequest request) {
        RoadmapMilestone milestone = milestoneRepository.findByIdAndRoadmapUserId(milestoneId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Roadmap milestone not found."));

        List<RoadmapTask> existing = taskRepository.findByMilestoneIdOrderByTaskOrderAsc(milestoneId);
        int nextOrder = existing.stream()
                .mapToInt(t -> t.getTaskOrder() != null ? t.getTaskOrder() : 0)
                .max()
                .orElse(0) + 1;

        RoadmapTask task = RoadmapTask.builder()
                .milestone(milestone)
                .taskOrder(nextOrder)
                .title(requireNonBlank(request.getTitle(), "Task title is required"))
                .resourceHint(trimToNull(request.getResourceHint()))
                .completed(false)
                .build();

        taskRepository.saveAndFlush(task);
        recalculateMilestoneFromTasks(milestone);
        return buildResponse(milestone.getRoadmap(), extractDetectedSkills(findLatestResume(userId)));
    }

    @Transactional
    public RoadmapResponse updateTask(UUID userId, UUID taskId, UpdateRoadmapTaskRequest request) {
        RoadmapTask task = taskRepository.findByIdAndMilestoneRoadmapUserId(taskId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Learning task not found."));

        if (request == null) {
            throw new BadRequestException("Task update payload is required.");
        }

        if (request.getTitle() != null && !request.getTitle().isBlank()) {
            task.setTitle(request.getTitle().trim());
        }
        if (request.getResourceHint() != null) {
            task.setResourceHint(trimToNull(request.getResourceHint()));
        }
        if (request.getCompleted() != null) {
            boolean done = request.getCompleted();
            task.setCompleted(done);
            task.setCompletedAt(done ? Instant.now() : null);
        }

        taskRepository.saveAndFlush(task);
        RoadmapMilestone milestone = task.getMilestone();
        recalculateMilestoneFromTasks(milestone);
        if (milestone.getStatus() == MilestoneStatus.COMPLETED) {
            promoteNextMilestoneIfNeeded(milestone.getRoadmap().getId(), milestone.getPhaseOrder());
        }
        return buildResponse(milestone.getRoadmap(), extractDetectedSkills(findLatestResume(userId)));
    }

    @Transactional
    public RoadmapResponse deleteTask(UUID userId, UUID taskId) {
        RoadmapTask task = taskRepository.findByIdAndMilestoneRoadmapUserId(taskId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Learning task not found."));

        RoadmapMilestone milestone = task.getMilestone();
        UUID milestoneId = milestone.getId();
        milestone.getTasks().removeIf(t -> taskId.equals(t.getId()));
        taskRepository.delete(task);
        taskRepository.flush();

        List<RoadmapTask> remaining = taskRepository.findByMilestoneIdOrderByTaskOrderAsc(milestoneId);
        for (int i = 0; i < remaining.size(); i++) {
            remaining.get(i).setTaskOrder(i + 1);
        }
        taskRepository.saveAllAndFlush(remaining);

        recalculateMilestoneFromTasks(milestone);
        return buildResponse(milestone.getRoadmap(), extractDetectedSkills(findLatestResume(userId)));
    }

    private void recalculateMilestoneFromTasks(RoadmapMilestone milestone) {
        List<RoadmapTask> tasks = taskRepository.findByMilestoneIdOrderByTaskOrderAsc(milestone.getId());
        if (tasks.isEmpty()) {
            return;
        }
        long completedCount = tasks.stream().filter(RoadmapTask::isCompleted).count();
        int pct = (int) Math.round((completedCount * 100.0) / tasks.size());
        milestone.setProgress(pct);
        if (completedCount == tasks.size()) {
            milestone.setStatus(MilestoneStatus.COMPLETED);
        } else if (completedCount > 0 || milestone.getStatus() == MilestoneStatus.COMPLETED) {
            milestone.setStatus(MilestoneStatus.IN_PROGRESS);
        }
        milestoneRepository.saveAndFlush(milestone);
    }

    private void promoteNextMilestoneIfNeeded(UUID roadmapId, Integer completedPhaseOrder) {
        List<RoadmapMilestone> milestones = milestoneRepository.findByRoadmapIdOrderByPhaseOrderAsc(roadmapId);
        boolean anyActive = milestones.stream().anyMatch(m -> m.getStatus() == MilestoneStatus.IN_PROGRESS);
        if (anyActive) {
            return;
        }
        for (RoadmapMilestone m : milestones) {
            if (m.getPhaseOrder() != null
                    && completedPhaseOrder != null
                    && m.getPhaseOrder() > completedPhaseOrder
                    && (m.getStatus() == MilestoneStatus.UPCOMING || m.getStatus() == MilestoneStatus.LOCKED)) {
                m.setStatus(MilestoneStatus.IN_PROGRESS);
                milestoneRepository.saveAndFlush(m);
                return;
            }
        }
    }

    private RoadmapResponse buildResponse(CareerRoadmap roadmap, List<String> detectedSkills) {
        List<RoadmapMilestone> milestones = milestoneRepository.findByRoadmapIdOrderByPhaseOrderAsc(roadmap.getId());
        List<RoadmapTask> allTasks = taskRepository.findByMilestoneRoadmapIdOrderByTaskOrderAsc(roadmap.getId());

        Map<UUID, List<RoadmapTask>> tasksByMilestone = new LinkedHashMap<>();
        for (RoadmapTask task : allTasks) {
            tasksByMilestone
                    .computeIfAbsent(task.getMilestone().getId(), ignored -> new ArrayList<>())
                    .add(task);
        }

        List<RoadmapMilestoneResponse> phaseResponses = new ArrayList<>();
        int completedMilestones = 0;
        int totalTasks = 0;
        int completedTasks = 0;
        int progressSum = 0;

        for (int i = 0; i < milestones.size(); i++) {
            RoadmapMilestone m = milestones.get(i);
            List<RoadmapTask> mTasks = tasksByMilestone.getOrDefault(m.getId(), Collections.emptyList());
            int mCompletedTasks = (int) mTasks.stream().filter(RoadmapTask::isCompleted).count();

            totalTasks += mTasks.size();
            completedTasks += mCompletedTasks;
            if (m.getStatus() == MilestoneStatus.COMPLETED) {
                completedMilestones++;
            }
            int mProgress = m.getProgress() != null ? m.getProgress() : 0;
            progressSum += mProgress;

            int orderNum = m.getPhaseOrder() != null ? m.getPhaseOrder() : (i + 1);
            List<RoadmapTaskResponse> taskDtos = mTasks.stream()
                    .map(t -> RoadmapTaskResponse.builder()
                            .id(t.getId())
                            .taskOrder(t.getTaskOrder())
                            .title(t.getTitle())
                            .resourceHint(t.getResourceHint())
                            .completed(t.isCompleted())
                            .completedAt(t.getCompletedAt())
                            .build())
                    .toList();

            phaseResponses.add(RoadmapMilestoneResponse.builder()
                    .id(m.getId())
                    .phaseOrder(orderNum)
                    .number(String.format("%02d", orderNum))
                    .title(m.getTitle())
                    .description(m.getDescription())
                    .duration(m.getDuration())
                    .status(m.getStatus())
                    .progress(mProgress)
                    .skillsGained(m.getSkillsGained() != null ? m.getSkillsGained() : Collections.emptyList())
                    .verifiedCredentials(m.getVerifiedCredentials())
                    .completedTaskCount(mCompletedTasks)
                    .totalTaskCount(mTasks.size())
                    .tasks(taskDtos)
                    .build());
        }

        int totalMilestones = phaseResponses.size();
        int overallProgress = totalMilestones == 0
                ? 0
                : (int) Math.round(progressSum / (double) totalMilestones);

        List<RoadmapSkillGapDto> enrichedGaps = enrichSkillGapsWithProgress(
                roadmap.getSkillGaps(),
                phaseResponses
        );

        int readinessScore = computeReadinessScore(overallProgress, enrichedGaps, totalMilestones);

        return RoadmapResponse.builder()
                .id(roadmap.getId())
                .configured(true)
                .currentRole(roadmap.getCurrentRole())
                .targetRole(roadmap.getTargetRole())
                .currentSalaryMedian(roadmap.getCurrentSalaryMedian())
                .targetSalaryMedian(roadmap.getTargetSalaryMedian())
                .estimatedTimeToAchieve(roadmap.getEstimatedTimeToAchieve())
                .basedOnResumeFileName(roadmap.getBasedOnResumeFileName())
                .detectedResumeSkills(detectedSkills)
                .overallProgress(overallProgress)
                .overallReadinessScore(readinessScore)
                .completedMilestones(completedMilestones)
                .totalMilestones(totalMilestones)
                .completedTasks(completedTasks)
                .totalTasks(totalTasks)
                .phases(phaseResponses)
                .skillGaps(enrichedGaps)
                .updatedAt(roadmap.getUpdatedAt())
                .build();
    }

    private List<RoadmapSkillGapDto> enrichSkillGapsWithProgress(
            List<RoadmapSkillGapDto> storedGaps,
            List<RoadmapMilestoneResponse> phases) {
        if (storedGaps == null || storedGaps.isEmpty()) {
            return Collections.emptyList();
        }
        int overallMilestonePct = phases.isEmpty()
                ? 0
                : (int) Math.round(phases.stream().mapToInt(RoadmapMilestoneResponse::getProgress).average().orElse(0));

        return storedGaps.stream().map(gap -> {
            int matchingProgress = phases.stream()
                    .filter(p -> p.getSkillsGained().stream()
                            .anyMatch(sk -> skillsOverlap(sk, gap.getSkill())))
                    .mapToInt(RoadmapMilestoneResponse::getProgress)
                    .max()
                    .orElse(overallMilestonePct);
            int gainedFromRoadmap = (int) Math.round((matchingProgress / 100.0) * gap.getRequired());
            int effectiveCurrent = Math.min(100, Math.max(gap.getCurrent(), gainedFromRoadmap));
            return RoadmapSkillGapDto.builder()
                    .skill(gap.getSkill())
                    .current(effectiveCurrent)
                    .required(gap.getRequired())
                    .importance(gap.getImportance())
                    .build();
        }).toList();
    }

    private int computeReadinessScore(
            int overallProgress,
            List<RoadmapSkillGapDto> skillGaps,
            int totalMilestones) {
        if (totalMilestones == 0) {
            return 0;
        }
        if (skillGaps == null || skillGaps.isEmpty()) {
            return overallProgress;
        }
        double avgSkillRatio = skillGaps.stream()
                .mapToDouble(g -> Math.min(1.0, g.getCurrent() / (double) Math.max(1, g.getRequired())))
                .average()
                .orElse(0.0);
        return (int) Math.max(0, Math.min(100, Math.round(overallProgress * 0.7 + avgSkillRatio * 30.0)));
    }

    private List<MilestoneTemplate> resolveMilestonesForCreation(CreateRoadmapRequest request, String targetRole) {
        if (request.getMilestones() != null && !request.getMilestones().isEmpty()) {
            List<MilestoneTemplate> custom = new ArrayList<>();
            for (CreateMilestoneRequest m : request.getMilestones()) {
                custom.add(new MilestoneTemplate(
                        requireNonBlank(m.getTitle(), "Milestone title is required"),
                        requireNonBlank(m.getDescription(), "Milestone description is required"),
                        defaultIfBlank(m.getDuration(), "4 weeks"),
                        cleanList(m.getSkillsGained()),
                        trimToNull(m.getVerifiedCredentials()),
                        cleanList(m.getTasks())
                ));
            }
            return custom;
        }

        if (Boolean.FALSE.equals(request.getUseStarterMilestones())) {
            return Collections.emptyList();
        }

        return buildStarterTemplates(targetRole);
    }

    private List<MilestoneTemplate> buildStarterTemplates(String targetRole) {
        String lower = targetRole.toLowerCase(Locale.ROOT);
        if (lower.contains("frontend") || lower.contains("react") || lower.contains("ui")) {
            return List.of(
                    new MilestoneTemplate(
                            "Core Frontend Architecture & TypeScript",
                            "Strengthen component boundaries, strict TypeScript patterns, and accessible UI state design.",
                            "4 weeks",
                            List.of("TypeScript", "React Architecture", "Accessibility (WCAG)"),
                            null,
                            List.of(
                                    "Audit state boundaries and replace prop drilling with clean context or hooks",
                                    "Add strict TypeScript types and form validation across core views",
                                    "Verify keyboard navigation and ARIA landmarks across primary flows"
                            )
                    ),
                    new MilestoneTemplate(
                            "Performance Optimization & Testing Discipline",
                            "Reduce bundle size, eliminate unnecessary re-renders, and ship reliable automated UI tests.",
                            "4 weeks",
                            List.of("Core Web Vitals", "Vitest / RTL", "Code Splitting"),
                            null,
                            List.of(
                                    "Profile bundle chunks and split heavy routes with lazy loading",
                                    "Write integration tests covering auth, API errors, and optimistic updates",
                                    "Measure and document render latency improvements"
                            )
                    ),
                    new MilestoneTemplate(
                            "Design Systems & Cross-Team Delivery",
                            "Standardize reusable tokens and lead architecture reviews for " + targetRole + " readiness.",
                            "6 weeks",
                            List.of("Design Systems", "API Contracts", "Technical RFCs"),
                            null,
                            List.of(
                                    "Document shared UI primitives and error-handling conventions",
                                    "Author a technical design RFC for a cross-cutting frontend capability",
                                    "Conduct two architecture walkthroughs with peer engineers"
                            )
                    )
            );
        }

        if (lower.contains("ai") || lower.contains("ml") || lower.contains("data")) {
            return List.of(
                    new MilestoneTemplate(
                            "Applied LLM & Retrieval Engineering",
                            "Build deterministic evaluation pipelines, structured outputs, and reliable retrieval workflows.",
                            "4 weeks",
                            List.of("Python", "Structured Prompting", "Vector Search"),
                            null,
                            List.of(
                                    "Build a reproducible evaluation harness with baseline accuracy metrics",
                                    "Implement schema-validated LLM extraction with graceful fallback handling",
                                    "Benchmark latency and token cost across candidate models"
                            )
                    ),
                    new MilestoneTemplate(
                            "Production Data & Service Integration",
                            "Integrate AI workflows behind authenticated APIs with PostgreSQL persistence and observability.",
                            "5 weeks",
                            List.of("PostgreSQL", "pgvector", "API Reliability"),
                            null,
                            List.of(
                                    "Persist inference history and user feedback in PostgreSQL",
                                    "Add rate-limit retries, circuit breaking, and structured error responses",
                                    "Instrument end-to-end latency and failure metrics"
                            )
                    ),
                    new MilestoneTemplate(
                            "System Design & Evaluation Governance",
                            "Prepare production architecture reviews and scale readiness for " + targetRole + ".",
                            "6 weeks",
                            List.of("Evaluation Pipelines", "Cost Governance", "System Architecture"),
                            null,
                            List.of(
                                    "Publish regression benchmarks before prompt or model upgrades",
                                    "Document privacy, key management, and fallback policies",
                                    "Complete two end-to-end system design mock reviews"
                            )
                    )
            );
        }

        return List.of(
                new MilestoneTemplate(
                        "Backend & API Foundations",
                        "Solidify REST API contracts, relational schema design, and secure authentication workflows.",
                        "4 weeks",
                        List.of("Java", "Spring Boot", "PostgreSQL", "REST APIs"),
                        null,
                        List.of(
                                "Design normalized PostgreSQL tables with explicit constraints and indexes",
                                "Implement DTO validation and consistent error handling across endpoints",
                                "Write controller and service unit tests with full edge-case coverage"
                        )
                ),
                new MilestoneTemplate(
                        "Distributed Reliability & Observability",
                        "Add resilient service boundaries, caching/performance tuning, and production diagnostics.",
                        "5 weeks",
                        List.of("Observability", "Query Optimization", "Resilience Patterns"),
                        null,
                        List.of(
                                "Profile slow SQL queries and eliminate N+1 fetch paths",
                                "Add structured request logging and health/readiness verification",
                                "Document failure modes, timeouts, and retry boundaries"
                        )
                ),
                new MilestoneTemplate(
                        "Architecture Leadership & Target Role Readiness",
                        "Demonstrate end-to-end ownership, cross-layer integration, and system design depth for " + targetRole + ".",
                        "6 weeks",
                        List.of("System Design", "CI/CD", "Technical RFCs"),
                        null,
                        List.of(
                                "Author an architecture RFC covering scalability, security, and rollout plan",
                                "Ship an end-to-end full-stack feature backed by automated tests",
                                "Complete two mock system design and behavioral interviews"
                        )
                )
        );
    }

    private List<RoadmapSkillGapDto> buildSkillGaps(
            String targetRole,
            List<RoadmapMilestone> milestones,
            List<String> detectedSkills) {
        List<RoadmapSkillGapDto> gaps = new ArrayList<>();
        List<String> focusSkills = new ArrayList<>();
        for (RoadmapMilestone m : milestones) {
            for (String skill : m.getSkillsGained()) {
                if (!focusSkills.contains(skill) && focusSkills.size() < 4) {
                    focusSkills.add(skill);
                }
            }
        }
        if (focusSkills.isEmpty()) {
            focusSkills.add("System Design (" + targetRole + ")");
            focusSkills.add("Production Testing");
        }

        for (int i = 0; i < focusSkills.size(); i++) {
            String skill = focusSkills.get(i);
            boolean hasResumeSkill = detectedSkills.stream().anyMatch(ds -> skillsOverlap(ds, skill));
            int baseline = hasResumeSkill ? 65 : 0;
            int required = (i == 0 || i == 1) ? 90 : 80;
            String importance = i == 0 ? "Critical" : (i == 1 ? "High" : "Medium");
            gaps.add(RoadmapSkillGapDto.builder()
                    .skill(skill)
                    .current(baseline)
                    .required(required)
                    .importance(importance)
                    .build());
        }
        return gaps;
    }

    private boolean skillsOverlap(String a, String b) {
        if (a == null || b == null) {
            return false;
        }
        String normA = a.trim().toLowerCase(Locale.ROOT);
        String normB = b.trim().toLowerCase(Locale.ROOT);
        if (normA.isEmpty() || normB.isEmpty()) {
            return false;
        }
        if (normA.equals(normB)) {
            return true;
        }
        return containsWholeToken(normA, normB) || containsWholeToken(normB, normA);
    }

    private boolean containsWholeToken(String text, String token) {
        Pattern pattern = Pattern.compile("(?<![a-z0-9])" + Pattern.quote(token) + "(?![a-z0-9])");
        return pattern.matcher(text).find();
    }

    private User findUser(UUID userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
    }

    private CareerRoadmap findRoadmapByUser(UUID userId) {
        findUser(userId);
        return careerRoadmapRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Career roadmap not found. Create your career goals first."));
    }

    private ResumeAnalysis findLatestResume(UUID userId) {
        List<ResumeAnalysis> history = resumeAnalysisRepository.findTop10ByUserIdOrderByCreatedAtDesc(userId);
        return history.isEmpty() ? null : history.get(0);
    }

    private List<String> extractDetectedSkills(ResumeAnalysis latestResume) {
        if (latestResume == null || latestResume.getSkillsDetected() == null) {
            return Collections.emptyList();
        }
        return latestResume.getSkillsDetected();
    }

    private List<String> cleanList(List<String> input) {
        if (input == null || input.isEmpty()) {
            return Collections.emptyList();
        }
        return input.stream()
                .filter(item -> item != null && !item.isBlank())
                .map(String::trim)
                .distinct()
                .toList();
    }

    private String requireNonBlank(String value, String errorMessage) {
        if (value == null || value.isBlank()) {
            throw new BadRequestException(errorMessage);
        }
        return value.trim();
    }

    private String defaultIfBlank(String value, String fallback) {
        return (value == null || value.isBlank()) ? fallback : value.trim();
    }

    private String trimToNull(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        return value.trim();
    }

    private record MilestoneTemplate(
            String title,
            String description,
            String duration,
            List<String> skillsGained,
            String verifiedCredentials,
            List<String> tasks) {
    }
}
