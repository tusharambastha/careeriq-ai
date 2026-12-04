package com.careeriq.service;

import com.careeriq.dto.ApplyJobRequest;
import com.careeriq.dto.CreateJobRequest;
import com.careeriq.dto.JobListingResponse;
import com.careeriq.dto.JobMatchRequest;
import com.careeriq.dto.JobMatchSummaryResponse;
import com.careeriq.entity.JobApplication;
import com.careeriq.entity.JobMatchResult;
import com.careeriq.entity.JobPosting;
import com.careeriq.entity.ResumeAnalysis;
import com.careeriq.entity.Role;
import com.careeriq.entity.User;
import com.careeriq.exception.BadRequestException;
import com.careeriq.exception.ForbiddenOperationException;
import com.careeriq.repository.JobApplicationRepository;
import com.careeriq.repository.JobMatchResultRepository;
import com.careeriq.repository.JobPostingRepository;
import com.careeriq.repository.ResumeAnalysisRepository;
import com.careeriq.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Instant;
import java.util.Collections;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class JobMatchingServiceTest {

    @Mock
    private JobPostingRepository jobPostingRepository;
    @Mock
    private JobMatchResultRepository jobMatchResultRepository;
    @Mock
    private JobApplicationRepository jobApplicationRepository;
    @Mock
    private ResumeAnalysisRepository resumeAnalysisRepository;
    @Mock
    private UserRepository userRepository;
    @Mock
    private GeminiResumeClient geminiResumeClient;

    @InjectMocks
    private JobMatchingService jobMatchingService;

    @Test
    void matchJobsUsesLatestResumeSkillsAndRanksBestFitFirst() {
        UUID userId = UUID.randomUUID();
        User user = User.builder().id(userId).fullName("Tushar").email("tushar@example.com").role(Role.CANDIDATE).build();

        JobPosting javaJob = JobPosting.builder()
                .id(UUID.randomUUID())
                .title("Java Backend Developer")
                .company("CareerIQ")
                .location("Remote")
                .remoteType("Remote")
                .salaryRange("$100k")
                .experienceLevel("Mid")
                .description("Build Java Spring Boot APIs with PostgreSQL and React")
                .requiredSkills(List.of("Java", "Spring Boot", "PostgreSQL", "React"))
                .responsibilities(List.of("API dev"))
                .requirements(List.of("Java 17"))
                .createdAt(Instant.now())
                .build();

        JobPosting devOpsJob = JobPosting.builder()
                .id(UUID.randomUUID())
                .title("Cloud DevOps Engineer")
                .company("CloudCo")
                .location("Remote")
                .remoteType("Remote")
                .salaryRange("$120k")
                .experienceLevel("Senior")
                .description("Kubernetes and Terraform")
                .requiredSkills(List.of("Docker", "Kubernetes", "Terraform", "AWS"))
                .responsibilities(List.of("Infra"))
                .requirements(List.of("K8s"))
                .createdAt(Instant.now())
                .build();

        JobPosting frontendJob = JobPosting.builder()
                .id(UUID.randomUUID())
                .title("Frontend Developer")
                .company("WebCo")
                .location("Remote")
                .remoteType("Remote")
                .salaryRange("$110k")
                .experienceLevel("Mid")
                .description("React and JavaScript UI")
                .requiredSkills(List.of("React", "JavaScript", "TypeScript"))
                .responsibilities(List.of("UI"))
                .requirements(List.of("React"))
                .createdAt(Instant.now())
                .build();

        ResumeAnalysis latestAnalysis = ResumeAnalysis.builder()
                .id(UUID.randomUUID())
                .user(user)
                .fileName("tushar_cv.pdf")
                .skillsDetected(List.of("Java", "Spring Boot", "Postgres", "React"))
                .overallImpression("Strong full-stack resume.")
                .build();

        when(userRepository.findById(userId)).thenReturn(Optional.of(user));
        when(jobPostingRepository.findAllByOrderByCreatedAtDesc()).thenReturn(List.of(devOpsJob, frontendJob, javaJob));
        when(resumeAnalysisRepository.findTop10ByUserIdOrderByCreatedAtDesc(userId)).thenReturn(List.of(latestAnalysis));
        when(geminiResumeClient.isConfigured()).thenReturn(false);
        when(jobMatchResultRepository.findByUserId(userId)).thenReturn(Collections.emptyList());
        when(jobApplicationRepository.findByUserId(userId)).thenReturn(Collections.emptyList());
        when(jobMatchResultRepository.save(any(JobMatchResult.class))).thenAnswer(inv -> inv.getArgument(0));

        JobMatchSummaryResponse summary = jobMatchingService.matchJobsForUser(userId, new JobMatchRequest());

        assertThat(summary.getMatchSource()).isEqualTo("SKILL_OVERLAP");
        assertThat(summary.getResumeFileName()).isEqualTo("tushar_cv.pdf");
        assertThat(summary.getJobs()).hasSize(3);
        assertThat(summary.getJobs().get(0).getTitle()).isEqualTo("Java Backend Developer");
        assertThat(summary.getJobs().get(0).getMatchedSkills())
                .containsExactlyInAnyOrder("Java", "Spring Boot", "PostgreSQL", "React");
        assertThat(summary.getJobs().get(0).getMatchScore())
                .isGreaterThan(summary.getJobs().get(1).getMatchScore());
        assertThat(summary.getJobs().get(1).getTitle()).isEqualTo("Frontend Developer");
        assertThat(summary.getJobs().get(1).getMatchedSkills()).containsExactly("React");
        assertThat(summary.getJobs().get(1).getMissingSkills()).containsExactlyInAnyOrder("JavaScript", "TypeScript");
    }

    @Test
    void matchJobsRequiresResumeOrManualSkills() {
        UUID userId = UUID.randomUUID();
        User user = User.builder().id(userId).fullName("Tushar").email("tushar@example.com").role(Role.CANDIDATE).build();

        when(userRepository.findById(userId)).thenReturn(Optional.of(user));
        when(jobPostingRepository.findAllByOrderByCreatedAtDesc()).thenReturn(List.of(
                JobPosting.builder().id(UUID.randomUUID()).title("Test").requiredSkills(List.of("Java")).build()
        ));
        when(resumeAnalysisRepository.findTop10ByUserIdOrderByCreatedAtDesc(userId)).thenReturn(Collections.emptyList());

        assertThatThrownBy(() -> jobMatchingService.matchJobsForUser(userId, new JobMatchRequest()))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("No resume skills found");
    }

    @Test
    void candidateCannotCreateJobPosting() {
        UUID userId = UUID.randomUUID();
        User candidate = User.builder().id(userId).role(Role.CANDIDATE).build();
        when(userRepository.findById(userId)).thenReturn(Optional.of(candidate));

        CreateJobRequest request = CreateJobRequest.builder()
                .title("Test Role")
                .company("Acme")
                .location("Remote")
                .remoteType("Remote")
                .salaryRange("$100k")
                .experienceLevel("Mid")
                .description("Desc")
                .requiredSkills(List.of("Java"))
                .build();

        assertThatThrownBy(() -> jobMatchingService.createJob(userId, request))
                .isInstanceOf(ForbiddenOperationException.class);
    }

    @Test
    void toggleSaveAndApplyPersistJobApplication() {
        UUID userId = UUID.randomUUID();
        UUID jobId = UUID.randomUUID();
        User user = User.builder().id(userId).role(Role.CANDIDATE).build();
        JobPosting job = JobPosting.builder().id(jobId).title("Java Dev").requiredSkills(List.of("Java")).build();

        when(userRepository.findById(userId)).thenReturn(Optional.of(user));
        when(jobPostingRepository.findById(jobId)).thenReturn(Optional.of(job));
        when(jobApplicationRepository.findByUserIdAndJobId(userId, jobId)).thenReturn(Optional.empty());
        when(jobApplicationRepository.save(any(JobApplication.class))).thenAnswer(inv -> inv.getArgument(0));
        when(jobMatchResultRepository.findByUserIdAndJobId(userId, jobId)).thenReturn(Optional.empty());

        JobListingResponse savedResp = jobMatchingService.toggleSaveJob(userId, jobId);
        assertThat(savedResp.isSaved()).isTrue();
        assertThat(savedResp.isApplied()).isFalse();

        JobListingResponse appliedResp = jobMatchingService.applyToJob(userId, jobId, new ApplyJobRequest("Excited!"));
        assertThat(appliedResp.isApplied()).isTrue();
        verify(jobApplicationRepository, org.mockito.Mockito.times(2)).save(any(JobApplication.class));
    }
}
