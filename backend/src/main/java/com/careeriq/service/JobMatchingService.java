package com.careeriq.service;

import com.careeriq.dto.ApplyJobRequest;
import com.careeriq.dto.CreateJobRequest;
import com.careeriq.dto.GeminiJobMatchItem;
import com.careeriq.dto.JobListingResponse;
import com.careeriq.dto.JobMatchRequest;
import com.careeriq.dto.JobMatchSummaryResponse;
import com.careeriq.entity.JobApplication;
import com.careeriq.entity.JobMatchResult;
import com.careeriq.entity.JobPosting;
import com.careeriq.entity.ResumeAnalysis;
import com.careeriq.entity.Role;
import com.careeriq.entity.User;
import com.careeriq.exception.AiServiceException;
import com.careeriq.exception.BadRequestException;
import com.careeriq.exception.ForbiddenOperationException;
import com.careeriq.exception.InvalidCredentialsException;
import com.careeriq.exception.ResourceNotFoundException;
import com.careeriq.repository.JobApplicationRepository;
import com.careeriq.repository.JobMatchResultRepository;
import com.careeriq.repository.JobPostingRepository;
import com.careeriq.repository.ResumeAnalysisRepository;
import com.careeriq.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.regex.Pattern;

@Slf4j
@Service
@RequiredArgsConstructor
public class JobMatchingService {

    private static final String SOURCE_GEMINI_AI = "GEMINI_AI";
    private static final String SOURCE_SKILL_OVERLAP = "SKILL_OVERLAP";

    private static final Map<String, String> SKILL_ALIASES = Map.ofEntries(
            Map.entry("postgres", "postgresql"),
            Map.entry("postgresql", "postgresql"),
            Map.entry("psql", "postgresql"),
            Map.entry("js", "javascript"),
            Map.entry("javascript", "javascript"),
            Map.entry("ts", "typescript"),
            Map.entry("typescript", "typescript"),
            Map.entry("reactjs", "react"),
            Map.entry("react.js", "react"),
            Map.entry("react 18", "react"),
            Map.entry("nodejs", "node.js"),
            Map.entry("node", "node.js"),
            Map.entry("springboot", "spring boot"),
            Map.entry("spring", "spring boot"),
            Map.entry("k8s", "kubernetes"),
            Map.entry("rest", "rest apis"),
            Map.entry("restful apis", "rest apis"),
            Map.entry("rest api", "rest apis"),
            Map.entry("tailwind", "tailwind css"),
            Map.entry("gemini", "gemini api"),
            Map.entry("google gemini", "gemini api")
    );

    private final JobPostingRepository jobPostingRepository;
    private final JobMatchResultRepository jobMatchResultRepository;
    private final JobApplicationRepository jobApplicationRepository;
    private final ResumeAnalysisRepository resumeAnalysisRepository;
    private final UserRepository userRepository;
    private final GeminiResumeClient geminiResumeClient;

    @Transactional(readOnly = true)
    public List<JobListingResponse> listJobsForUser(UUID userId) {
        List<JobPosting> jobs = jobPostingRepository.findAllByOrderByCreatedAtDesc();
        Map<UUID, JobMatchResult> matchesByJob = mapMatchesByJob(userId);
        Map<UUID, JobApplication> appsByJob = mapApplicationsByJob(userId);

        return jobs.stream()
                .map(job -> toResponse(job, matchesByJob.get(job.getId()), appsByJob.get(job.getId())))
                .sorted(Comparator.comparing(
                        (JobListingResponse r) -> r.getMatchScore() != null ? r.getMatchScore() : -1,
                        Comparator.reverseOrder()
                ))
                .toList();
    }

    @Transactional
    public JobMatchSummaryResponse matchJobsForUser(UUID userId, JobMatchRequest request) {
        User user = loadUser(userId);
        List<JobPosting> jobs = jobPostingRepository.findAllByOrderByCreatedAtDesc();
        if (jobs.isEmpty()) {
            throw new BadRequestException("No job postings are available to match against.");
        }

        List<ResumeAnalysis> analyses = resumeAnalysisRepository.findTop10ByUserIdOrderByCreatedAtDesc(userId);
        ResumeAnalysis latestAnalysis = analyses.isEmpty() ? null : analyses.get(0);

        List<String> combinedSkills = collectCandidateSkills(
                latestAnalysis != null ? latestAnalysis.getSkillsDetected() : null,
                request != null ? request.getSkills() : null
        );

        if (combinedSkills.isEmpty()) {
            throw new BadRequestException(
                    "No resume skills found. Upload a PDF in Resume Analyzer or provide skills to run job matching."
            );
        }

        boolean allowAi = request == null || request.getUseAi() == null || request.getUseAi();
        Map<String, GeminiJobMatchItem> aiMatches = Collections.emptyMap();
        String overallSource = SOURCE_SKILL_OVERLAP;

        if (allowAi && geminiResumeClient.isConfigured()) {
            try {
                String summary = latestAnalysis != null ? latestAnalysis.getOverallImpression() : null;
                aiMatches = geminiResumeClient.evaluateJobMatches(combinedSkills, summary, jobs);
                if (!aiMatches.isEmpty()) {
                    overallSource = SOURCE_GEMINI_AI;
                }
            } catch (AiServiceException ex) {
                log.warn("Gemini job matching failed, falling back to deterministic skill overlap: {}", ex.getMessage());
            }
        }

        Map<UUID, JobMatchResult> existingMatches = mapMatchesByJob(userId);
        Map<UUID, JobApplication> appsByJob = mapApplicationsByJob(userId);
        Instant now = Instant.now();

        List<JobListingResponse> responses = new ArrayList<>();
        for (JobPosting job : jobs) {
            GeminiJobMatchItem aiItem = aiMatches.get(job.getId().toString());
            ComputedMatch computed = aiItem != null
                    ? new ComputedMatch(
                            aiItem.getMatchScore(),
                            aiItem.getMatchedSkills(),
                            aiItem.getMissingSkills(),
                            aiItem.getMatchExplanation(),
                            SOURCE_GEMINI_AI)
                    : computeDeterministicMatch(combinedSkills, job);

            JobMatchResult entity = existingMatches.getOrDefault(
                    job.getId(),
                    JobMatchResult.builder().user(user).job(job).build()
            );
            entity.setResumeAnalysisId(latestAnalysis != null ? latestAnalysis.getId() : null);
            entity.setMatchScore(computed.score());
            entity.setMatchedSkills(computed.matchedSkills());
            entity.setMissingSkills(computed.missingSkills());
            entity.setMatchExplanation(computed.explanation());
            entity.setMatchSource(computed.source());

            JobMatchResult savedMatch = jobMatchResultRepository.save(entity);
            responses.add(toResponse(job, savedMatch, appsByJob.get(job.getId())));
        }

        responses.sort(Comparator.comparing(JobListingResponse::getMatchScore, Comparator.reverseOrder()));

        return JobMatchSummaryResponse.builder()
                .jobs(responses)
                .skillsUsed(combinedSkills)
                .resumeFileName(latestAnalysis != null ? latestAnalysis.getFileName() : null)
                .matchSource(overallSource)
                .matchedAt(now)
                .build();
    }

    @Transactional
    public JobListingResponse createJob(UUID userId, CreateJobRequest request) {
        User user = loadUser(userId);
        if (user.getRole() != Role.RECRUITER) {
            throw new ForbiddenOperationException("Only recruiter accounts can publish new job postings.");
        }

        JobPosting job = JobPosting.builder()
                .title(request.getTitle().trim())
                .company(request.getCompany().trim())
                .location(request.getLocation().trim())
                .remoteType(request.getRemoteType().trim())
                .salaryRange(request.getSalaryRange().trim())
                .experienceLevel(request.getExperienceLevel().trim())
                .employmentType(hasText(request.getEmploymentType()) ? request.getEmploymentType().trim() : "Full-time")
                .postedDate(hasText(request.getPostedDate()) ? request.getPostedDate().trim() : "Just posted")
                .description(request.getDescription().trim())
                .requiredSkills(cleanList(request.getRequiredSkills()))
                .responsibilities(cleanList(request.getResponsibilities()))
                .requirements(cleanList(request.getRequirements()))
                .createdBy(user)
                .build();

        JobPosting saved = jobPostingRepository.save(job);
        return toResponse(saved, null, null);
    }

    @Transactional
    public JobListingResponse toggleSaveJob(UUID userId, UUID jobId) {
        User user = loadUser(userId);
        JobPosting job = loadJob(jobId);

        JobApplication app = jobApplicationRepository.findByUserIdAndJobId(userId, jobId)
                .orElseGet(() -> JobApplication.builder()
                        .user(user)
                        .job(job)
                        .saved(false)
                        .applied(false)
                        .build());

        app.setSaved(!app.isSaved());
        JobApplication savedApp = jobApplicationRepository.save(app);

        JobMatchResult match = jobMatchResultRepository.findByUserIdAndJobId(userId, jobId).orElse(null);
        return toResponse(job, match, savedApp);
    }

    @Transactional
    public JobListingResponse applyToJob(UUID userId, UUID jobId, ApplyJobRequest request) {
        User user = loadUser(userId);
        JobPosting job = loadJob(jobId);

        JobApplication app = jobApplicationRepository.findByUserIdAndJobId(userId, jobId)
                .orElseGet(() -> JobApplication.builder()
                        .user(user)
                        .job(job)
                        .saved(false)
                        .applied(false)
                        .build());

        if (app.isApplied()) {
            throw new BadRequestException("You have already applied to this position.");
        }

        app.setApplied(true);
        app.setCoverNote(request != null && request.getCoverNote() != null ? request.getCoverNote().trim() : null);
        JobApplication savedApp = jobApplicationRepository.save(app);

        JobMatchResult match = jobMatchResultRepository.findByUserIdAndJobId(userId, jobId).orElse(null);
        return toResponse(job, match, savedApp);
    }

    private ComputedMatch computeDeterministicMatch(List<String> candidateSkills, JobPosting job) {
        Set<String> normalizedUserSkills = new LinkedHashSet<>();
        for (String skill : candidateSkills) {
            normalizedUserSkills.add(normalizeSkill(skill));
        }

        List<String> requiredSkills = job.getRequiredSkills() != null ? job.getRequiredSkills() : Collections.emptyList();
        List<String> matched = new ArrayList<>();
        List<String> missing = new ArrayList<>();

        String descLower = (job.getDescription() + " " + String.join(" ", cleanList(job.getRequirements())))
                .toLowerCase(Locale.ROOT);

        for (String reqSkill : requiredSkills) {
            String normReq = normalizeSkill(reqSkill);
            boolean isMatched = normalizedUserSkills.stream().anyMatch(u -> skillsMatch(u, normReq));
            if (isMatched) {
                matched.add(reqSkill);
            } else {
                missing.add(reqSkill);
            }
        }

        int totalRequired = requiredSkills.size();
        double requiredRatio = totalRequired > 0 ? (double) matched.size() / totalRequired : 0.0;

        long bonusHits = normalizedUserSkills.stream()
                .filter(skill -> skill.length() >= 2 && containsWholeToken(descLower, skill))
                .count();
        double bonusScore = Math.min(15.0, bonusHits * 3.0);

        int rawScore = (int) Math.round(requiredRatio * 85.0 + bonusScore);
        int boundedScore = totalRequired > 0 && matched.isEmpty()
                ? Math.min(25, rawScore)
                : Math.max(15, Math.min(100, rawScore));

        String explanation = String.format(
                "Matched %d of %d required skills (%s)%s.",
                matched.size(),
                totalRequired,
                matched.isEmpty() ? "none" : String.join(", ", matched),
                missing.isEmpty() ? "" : "; missing " + String.join(", ", missing)
        );

        return new ComputedMatch(boundedScore, matched, missing, explanation, SOURCE_SKILL_OVERLAP);
    }

    private List<String> collectCandidateSkills(List<String> resumeSkills, List<String> requestedSkills) {
        Map<String, String> unique = new LinkedHashMap<>();
        if (resumeSkills != null) {
            for (String s : resumeSkills) {
                if (s != null && !s.isBlank()) {
                    unique.putIfAbsent(normalizeSkill(s), s.trim());
                }
            }
        }
        if (requestedSkills != null) {
            for (String s : requestedSkills) {
                if (s != null && !s.isBlank()) {
                    unique.putIfAbsent(normalizeSkill(s), s.trim());
                }
            }
        }
        return new ArrayList<>(unique.values());
    }

    private String normalizeSkill(String raw) {
        String lower = raw.trim().toLowerCase(Locale.ROOT);
        return SKILL_ALIASES.getOrDefault(lower, lower);
    }

    private boolean skillsMatch(String userSkill, String requiredSkill) {
        if (userSkill.equals(requiredSkill)) {
            return true;
        }
        return containsWholeToken(userSkill, requiredSkill) || containsWholeToken(requiredSkill, userSkill);
    }

    private boolean containsWholeToken(String text, String token) {
        if (token.isBlank() || text.isBlank()) {
            return false;
        }
        Pattern pattern = Pattern.compile("(?<![a-z0-9])" + Pattern.quote(token) + "(?![a-z0-9])");
        return pattern.matcher(text).find();
    }

    private List<String> cleanList(List<String> input) {
        if (input == null) return Collections.emptyList();
        return input.stream()
                .filter(s -> s != null && !s.isBlank())
                .map(String::trim)
                .toList();
    }

    private Map<UUID, JobMatchResult> mapMatchesByJob(UUID userId) {
        Map<UUID, JobMatchResult> map = new LinkedHashMap<>();
        for (JobMatchResult m : jobMatchResultRepository.findByUserId(userId)) {
            map.put(m.getJob().getId(), m);
        }
        return map;
    }

    private Map<UUID, JobApplication> mapApplicationsByJob(UUID userId) {
        Map<UUID, JobApplication> map = new LinkedHashMap<>();
        for (JobApplication a : jobApplicationRepository.findByUserId(userId)) {
            map.put(a.getJob().getId(), a);
        }
        return map;
    }

    private boolean hasText(String value) {
        return value != null && !value.isBlank();
    }

    private User loadUser(UUID userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new InvalidCredentialsException("Authenticated user account was not found."));
    }

    private JobPosting loadJob(UUID jobId) {
        return jobPostingRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Job posting not found: " + jobId));
    }

    private JobListingResponse toResponse(JobPosting job, JobMatchResult match, JobApplication app) {
        return JobListingResponse.builder()
                .id(job.getId())
                .title(job.getTitle())
                .company(job.getCompany())
                .location(job.getLocation())
                .remoteType(job.getRemoteType())
                .salaryRange(job.getSalaryRange())
                .experienceLevel(job.getExperienceLevel())
                .employmentType(hasText(job.getEmploymentType()) ? job.getEmploymentType() : "Full-time")
                .postedDate(hasText(job.getPostedDate()) ? job.getPostedDate() : "Recently posted")
                .description(job.getDescription())
                .requiredSkills(job.getRequiredSkills())
                .responsibilities(job.getResponsibilities())
                .requirements(job.getRequirements())
                .matchScore(match != null ? match.getMatchScore() : null)
                .matchedSkills(match != null ? match.getMatchedSkills() : Collections.emptyList())
                .missingSkills(match != null ? match.getMissingSkills() : Collections.emptyList())
                .matchExplanation(match != null ? match.getMatchExplanation() : null)
                .matchSource(match != null ? match.getMatchSource() : null)
                .saved(app != null && app.isSaved())
                .applied(app != null && app.isApplied())
                .createdAt(job.getCreatedAt())
                .build();
    }

    private record ComputedMatch(
            int score,
            List<String> matchedSkills,
            List<String> missingSkills,
            String explanation,
            String source) {
    }
}
