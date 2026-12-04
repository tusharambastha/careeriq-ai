package com.careeriq.service;

import com.careeriq.dto.GeminiInterviewEvaluation;
import com.careeriq.dto.InterviewOverviewResponse;
import com.careeriq.dto.InterviewSubmissionResponse;
import com.careeriq.dto.SubmitInterviewAnswerRequest;
import com.careeriq.entity.EvaluationMode;
import com.careeriq.entity.InterviewAnswerSubmission;
import com.careeriq.entity.InterviewCategory;
import com.careeriq.entity.InterviewQuestion;
import com.careeriq.entity.Role;
import com.careeriq.entity.User;
import com.careeriq.exception.AiServiceException;
import com.careeriq.exception.ResourceNotFoundException;
import com.careeriq.repository.InterviewAnswerSubmissionRepository;
import com.careeriq.repository.InterviewQuestionRepository;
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
class InterviewPrepServiceTest {

    @Mock
    private InterviewQuestionRepository questionRepository;
    @Mock
    private InterviewAnswerSubmissionRepository submissionRepository;
    @Mock
    private UserRepository userRepository;
    @Mock
    private GeminiResumeClient geminiResumeClient;

    @InjectMocks
    private InterviewPrepService interviewPrepService;

    private User buildUser(UUID id) {
        return User.builder()
                .id(id)
                .fullName("Ananya")
                .email("ananya@example.com")
                .role(Role.CANDIDATE)
                .build();
    }

    private InterviewQuestion buildQuestion(UUID id, InterviewCategory category, int order) {
        return InterviewQuestion.builder()
                .id(id)
                .category(category)
                .targetRole("Backend Engineer")
                .difficulty("Medium")
                .questionText("Sample question " + order)
                .guidanceContext("Guidance context")
                .sampleAnswerPoints(List.of("Point A", "Point B"))
                .evaluationCriteria(List.of("Clarity"))
                .questionOrder(order)
                .build();
    }

    @Test
    void getOverviewComputesProgressAcrossAllSixCategories() {
        UUID userId = UUID.randomUUID();
        User user = buildUser(userId);
        InterviewQuestion javaQ = buildQuestion(UUID.randomUUID(), InterviewCategory.JAVA, 1);
        InterviewQuestion springQ = buildQuestion(UUID.randomUUID(), InterviewCategory.SPRING_BOOT, 2);
        InterviewQuestion sqlQ = buildQuestion(UUID.randomUUID(), InterviewCategory.SQL, 3);
        InterviewQuestion dsaQ = buildQuestion(UUID.randomUUID(), InterviewCategory.DSA, 4);
        InterviewQuestion hrQ = buildQuestion(UUID.randomUUID(), InterviewCategory.HR, 5);
        InterviewQuestion behQ = buildQuestion(UUID.randomUUID(), InterviewCategory.BEHAVIORAL, 6);

        InterviewAnswerSubmission sub = InterviewAnswerSubmission.builder()
                .id(UUID.randomUUID())
                .user(user)
                .question(springQ)
                .answerText("Spring Boot uses dynamic AOP proxies.")
                .wordCount(6)
                .practiceDurationSeconds(30)
                .evaluationMode(EvaluationMode.STATIC_PRACTICE)
                .submittedAt(Instant.now())
                .build();

        when(userRepository.findById(userId)).thenReturn(Optional.of(user));
        when(questionRepository.findAllByOrderByQuestionOrderAsc())
                .thenReturn(List.of(javaQ, springQ, sqlQ, dsaQ, hrQ, behQ));
        when(submissionRepository.findByUserIdWithQuestionOrderBySubmittedAtDesc(userId))
                .thenReturn(List.of(sub));
        when(geminiResumeClient.isConfigured()).thenReturn(false);

        InterviewOverviewResponse overview = interviewPrepService.getOverview(userId, "Spring Boot", null, null);

        assertThat(overview.isAiAvailable()).isFalse();
        assertThat(overview.getPracticeMode()).isEqualTo(EvaluationMode.STATIC_PRACTICE);
        assertThat(overview.getTotalQuestions()).isEqualTo(6);
        assertThat(overview.getPracticedQuestionCount()).isEqualTo(1);
        assertThat(overview.getProgressPercentage()).isEqualTo(17);
        assertThat(overview.getCategoryProgress()).hasSize(6);
        assertThat(overview.getQuestions()).hasSize(1);
        assertThat(overview.getQuestions().get(0).isPracticed()).isTrue();
    }

    @Test
    void submitAnswerUsesStaticPracticeWithoutFakingAiWhenGeminiMissing() {
        UUID userId = UUID.randomUUID();
        UUID questionId = UUID.randomUUID();
        User user = buildUser(userId);
        InterviewQuestion question = buildQuestion(questionId, InterviewCategory.SQL, 1);

        when(userRepository.findById(userId)).thenReturn(Optional.of(user));
        when(questionRepository.findById(questionId)).thenReturn(Optional.of(question));
        when(geminiResumeClient.isConfigured()).thenReturn(false);
        when(submissionRepository.saveAndFlush(any(InterviewAnswerSubmission.class))).thenAnswer(inv -> {
            InterviewAnswerSubmission s = inv.getArgument(0);
            s.setId(UUID.randomUUID());
            s.setSubmittedAt(Instant.now());
            return s;
        });

        InterviewSubmissionResponse response = interviewPrepService.submitAnswer(
                userId,
                SubmitInterviewAnswerRequest.builder()
                        .questionId(questionId)
                        .answerText("Composite B-Tree indexes sort lexicographically by leftmost columns.")
                        .practiceDurationSeconds(40)
                        .useAi(true)
                        .build()
        );

        assertThat(response.getEvaluationMode()).isEqualTo(EvaluationMode.STATIC_PRACTICE);
        assertThat(response.getAiScore()).isNull();
        assertThat(response.getStrengths()).isEmpty();
        assertThat(response.getImprovements()).isEmpty();
        assertThat(response.getAiUnavailableNotice()).contains("GEMINI_API_KEY is not configured");
    }

    @Test
    void submitAnswerUsesGeminiAiWhenConfiguredAndFallsBackOnFailure() {
        UUID userId = UUID.randomUUID();
        UUID questionId = UUID.randomUUID();
        User user = buildUser(userId);
        InterviewQuestion question = buildQuestion(questionId, InterviewCategory.JAVA, 1);

        when(userRepository.findById(userId)).thenReturn(Optional.of(user));
        when(questionRepository.findById(questionId)).thenReturn(Optional.of(question));
        when(geminiResumeClient.isConfigured()).thenReturn(true);
        when(geminiResumeClient.getModelName()).thenReturn("gemini-2.5-flash-lite");
        when(geminiResumeClient.evaluateInterviewAnswer(any(), any())).thenReturn(
                GeminiInterviewEvaluation.builder()
                        .score(88)
                        .rating("Strong Response")
                        .feedbackSummary("Clear explanation of HashMap buckets and equals/hashCode.")
                        .strengths(List.of("Accurate bucket mechanics"))
                        .improvements(List.of("Mention Java 8 treeification threshold"))
                        .build()
        );
        when(submissionRepository.saveAndFlush(any(InterviewAnswerSubmission.class))).thenAnswer(inv -> {
            InterviewAnswerSubmission s = inv.getArgument(0);
            s.setId(UUID.randomUUID());
            s.setSubmittedAt(Instant.now());
            return s;
        });

        InterviewSubmissionResponse aiResp = interviewPrepService.submitAnswer(
                userId,
                SubmitInterviewAnswerRequest.builder()
                        .questionId(questionId)
                        .answerText("HashMap computes bucket indices using spread hash codes and requires consistent equals/hashCode.")
                        .practiceDurationSeconds(60)
                        .useAi(true)
                        .build()
        );

        assertThat(aiResp.getEvaluationMode()).isEqualTo(EvaluationMode.GEMINI_AI);
        assertThat(aiResp.getAiScore()).isEqualTo(88);
        assertThat(aiResp.getStrengths()).containsExactly("Accurate bucket mechanics");

        // Now simulate Gemini quota/API failure -> falls back cleanly to STATIC_PRACTICE without faking score
        when(geminiResumeClient.evaluateInterviewAnswer(any(), any()))
                .thenThrow(new AiServiceException("Gemini API returned HTTP 429."));

        InterviewSubmissionResponse fallbackResp = interviewPrepService.submitAnswer(
                userId,
                SubmitInterviewAnswerRequest.builder()
                        .questionId(questionId)
                        .answerText("HashMap stores keys in buckets and uses linked lists or red-black trees.")
                        .practiceDurationSeconds(50)
                        .useAi(true)
                        .build()
        );

        assertThat(fallbackResp.getEvaluationMode()).isEqualTo(EvaluationMode.STATIC_PRACTICE);
        assertThat(fallbackResp.getAiScore()).isNull();
        assertThat(fallbackResp.getAiUnavailableNotice()).contains("Static Question Practice Mode");
    }

    @Test
    void deleteSubmissionVerifiesOwnership() {
        UUID ownerId = UUID.randomUUID();
        UUID otherId = UUID.randomUUID();
        UUID submissionId = UUID.randomUUID();
        User owner = buildUser(ownerId);
        User other = buildUser(otherId);
        InterviewAnswerSubmission sub = InterviewAnswerSubmission.builder()
                .id(submissionId)
                .user(owner)
                .question(buildQuestion(UUID.randomUUID(), InterviewCategory.DSA, 1))
                .answerText("LRU Cache uses HashMap and doubly linked list.")
                .wordCount(8)
                .practiceDurationSeconds(20)
                .evaluationMode(EvaluationMode.STATIC_PRACTICE)
                .strengths(Collections.emptyList())
                .improvements(Collections.emptyList())
                .build();

        when(userRepository.findById(ownerId)).thenReturn(Optional.of(owner));
        when(userRepository.findById(otherId)).thenReturn(Optional.of(other));
        when(submissionRepository.findByIdAndUserId(submissionId, ownerId)).thenReturn(Optional.of(sub));
        when(submissionRepository.findByIdAndUserId(submissionId, otherId)).thenReturn(Optional.empty());

        interviewPrepService.deleteSubmission(ownerId, submissionId);
        verify(submissionRepository).delete(sub);

        assertThatThrownBy(() -> interviewPrepService.deleteSubmission(otherId, submissionId))
                .isInstanceOf(ResourceNotFoundException.class);
    }
}
