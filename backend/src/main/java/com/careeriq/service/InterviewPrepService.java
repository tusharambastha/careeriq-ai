package com.careeriq.service;

import com.careeriq.dto.GeminiInterviewEvaluation;
import com.careeriq.dto.InterviewCategoryProgressResponse;
import com.careeriq.dto.InterviewOverviewResponse;
import com.careeriq.dto.InterviewQuestionResponse;
import com.careeriq.dto.InterviewSubmissionResponse;
import com.careeriq.dto.SubmitInterviewAnswerRequest;
import com.careeriq.entity.EvaluationMode;
import com.careeriq.entity.InterviewAnswerSubmission;
import com.careeriq.entity.InterviewCategory;
import com.careeriq.entity.InterviewQuestion;
import com.careeriq.entity.User;
import com.careeriq.exception.AiConfigurationException;
import com.careeriq.exception.AiServiceException;
import com.careeriq.exception.BadRequestException;
import com.careeriq.exception.ResourceNotFoundException;
import com.careeriq.repository.InterviewAnswerSubmissionRepository;
import com.careeriq.repository.InterviewQuestionRepository;
import com.careeriq.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.ArrayList;
import java.util.Collections;
import java.util.EnumMap;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class InterviewPrepService {

    private static final String STATIC_MODE_LABEL = "Static Practice Mode";
    private static final String STATIC_MODE_SUMMARY =
            "Saved in Static Question Practice Mode (Gemini AI is not active). Compare your response honestly against the curated key points and criteria below.";

    private final InterviewQuestionRepository questionRepository;
    private final InterviewAnswerSubmissionRepository submissionRepository;
    private final UserRepository userRepository;
    private final GeminiResumeClient geminiResumeClient;

    @Transactional(readOnly = true)
    public InterviewOverviewResponse getOverview(
            UUID userId,
            String categoryFilter,
            String difficultyFilter,
            String roleFilter) {
        findUser(userId);
        List<InterviewQuestion> allQuestions = questionRepository.findAllByOrderByQuestionOrderAsc();
        List<InterviewAnswerSubmission> userSubmissions =
                submissionRepository.findByUserIdWithQuestionOrderBySubmittedAtDesc(userId);

        Map<UUID, Integer> attemptCounts = new HashMap<>();
        Map<UUID, Instant> latestAttempts = new HashMap<>();
        Map<InterviewCategory, Set<UUID>> practicedIdsByCategory = new EnumMap<>(InterviewCategory.class);
        Map<InterviewCategory, Integer> submissionCountByCategory = new EnumMap<>(InterviewCategory.class);

        for (InterviewAnswerSubmission sub : userSubmissions) {
            UUID qId = sub.getQuestion().getId();
            InterviewCategory cat = sub.getQuestion().getCategory();
            attemptCounts.merge(qId, 1, Integer::sum);
            latestAttempts.putIfAbsent(qId, sub.getSubmittedAt());
            practicedIdsByCategory.computeIfAbsent(cat, ignored -> new HashSet<>()).add(qId);
            submissionCountByCategory.merge(cat, 1, Integer::sum);
        }

        Map<InterviewCategory, Integer> totalByCategory = new EnumMap<>(InterviewCategory.class);
        for (InterviewQuestion q : allQuestions) {
            totalByCategory.merge(q.getCategory(), 1, Integer::sum);
        }

        List<InterviewCategoryProgressResponse> categoryProgress = new ArrayList<>();
        for (InterviewCategory category : InterviewCategory.values()) {
            int totalInCategory = totalByCategory.getOrDefault(category, 0);
            int practicedInCategory = practicedIdsByCategory.getOrDefault(category, Collections.emptySet()).size();
            int subCount = submissionCountByCategory.getOrDefault(category, 0);
            categoryProgress.add(InterviewCategoryProgressResponse.builder()
                    .category(category)
                    .label(category.getDisplayName())
                    .totalQuestions(totalInCategory)
                    .practicedQuestions(practicedInCategory)
                    .submissionCount(subCount)
                    .build());
        }

        InterviewCategory parsedCategory = (categoryFilter != null && !categoryFilter.isBlank()
                && !"all".equalsIgnoreCase(categoryFilter.trim()))
                ? InterviewCategory.fromInput(categoryFilter)
                : null;

        List<InterviewQuestionResponse> filteredQuestions = allQuestions.stream()
                .filter(q -> parsedCategory == null || q.getCategory() == parsedCategory)
                .filter(q -> matchesIgnoreCaseFilter(q.getDifficulty(), difficultyFilter))
                .filter(q -> matchesIgnoreCaseFilter(q.getTargetRole(), roleFilter))
                .map(q -> {
                    int attempts = attemptCounts.getOrDefault(q.getId(), 0);
                    return InterviewQuestionResponse.builder()
                            .id(q.getId())
                            .category(q.getCategory())
                            .categoryLabel(q.getCategory().getDisplayName())
                            .role(q.getTargetRole())
                            .difficulty(q.getDifficulty())
                            .question(q.getQuestionText())
                            .starContext(q.getGuidanceContext())
                            .sampleAnswerPoints(q.getSampleAnswerPoints() != null ? q.getSampleAnswerPoints() : Collections.emptyList())
                            .aiEvaluationCriteria(q.getEvaluationCriteria() != null ? q.getEvaluationCriteria() : Collections.emptyList())
                            .practiced(attempts > 0)
                            .attemptCount(attempts)
                            .latestSubmittedAt(latestAttempts.get(q.getId()))
                            .build();
                })
                .toList();

        int totalQuestions = allQuestions.size();
        int practicedQuestions = attemptCounts.size();
        int progressPct = totalQuestions == 0
                ? 0
                : (int) Math.round((practicedQuestions * 100.0) / totalQuestions);

        boolean aiAvailable = geminiResumeClient.isConfigured();

        return InterviewOverviewResponse.builder()
                .aiAvailable(aiAvailable)
                .practiceMode(aiAvailable ? EvaluationMode.GEMINI_AI : EvaluationMode.STATIC_PRACTICE)
                .totalQuestions(totalQuestions)
                .practicedQuestionCount(practicedQuestions)
                .totalSubmissions(userSubmissions.size())
                .progressPercentage(progressPct)
                .categoryProgress(categoryProgress)
                .questions(filteredQuestions)
                .build();
    }

    @Transactional
    public InterviewSubmissionResponse submitAnswer(UUID userId, SubmitInterviewAnswerRequest request) {
        User user = findUser(userId);
        if (request == null || request.getQuestionId() == null) {
            throw new BadRequestException("Question ID is required.");
        }
        String answerText = request.getAnswerText() == null ? "" : request.getAnswerText().trim();
        if (answerText.length() < 10) {
            throw new BadRequestException("Please enter at least 10 characters for your interview answer.");
        }

        InterviewQuestion question = questionRepository.findById(request.getQuestionId())
                .orElseThrow(() -> new ResourceNotFoundException("Interview question not found."));

        int wordCount = answerText.split("\\s+").length;
        int durationSeconds = request.getPracticeDurationSeconds() != null
                ? Math.max(0, request.getPracticeDurationSeconds())
                : 0;

        boolean wantsAi = !Boolean.FALSE.equals(request.getUseAi());
        EvaluationMode mode = EvaluationMode.STATIC_PRACTICE;
        Integer aiScore = null;
        String rating = STATIC_MODE_LABEL;
        String feedbackSummary = STATIC_MODE_SUMMARY;
        List<String> strengths = Collections.emptyList();
        List<String> improvements = Collections.emptyList();
        String modelUsed = EvaluationMode.STATIC_PRACTICE.name();
        String aiUnavailableNotice = null;

        if (!wantsAi) {
            aiUnavailableNotice = "Submitted in Static Question Practice Mode by user preference.";
        } else if (!geminiResumeClient.isConfigured()) {
            aiUnavailableNotice = "Gemini AI is unavailable because GEMINI_API_KEY is not configured. Saved in Static Question Practice Mode without simulated AI scores.";
        } else {
            try {
                GeminiInterviewEvaluation eval = geminiResumeClient.evaluateInterviewAnswer(question, answerText);
                mode = EvaluationMode.GEMINI_AI;
                aiScore = eval.getScore();
                rating = eval.getRating();
                feedbackSummary = eval.getFeedbackSummary();
                strengths = eval.getStrengths();
                improvements = eval.getImprovements();
                modelUsed = geminiResumeClient.getModelName();
            } catch (AiConfigurationException | AiServiceException ex) {
                log.warn("Gemini interview evaluation unavailable; saving in static practice mode: {}", ex.getMessage());
                aiUnavailableNotice = ex.getMessage() + " Answer saved in Static Question Practice Mode.";
            }
        }

        InterviewAnswerSubmission saved = submissionRepository.saveAndFlush(
                InterviewAnswerSubmission.builder()
                        .user(user)
                        .question(question)
                        .answerText(answerText)
                        .wordCount(wordCount)
                        .practiceDurationSeconds(durationSeconds)
                        .evaluationMode(mode)
                        .aiScore(aiScore)
                        .rating(rating)
                        .feedbackSummary(feedbackSummary)
                        .strengths(strengths)
                        .improvements(improvements)
                        .modelUsed(modelUsed)
                        .build()
        );

        return toSubmissionResponse(saved, aiUnavailableNotice);
    }

    @Transactional(readOnly = true)
    public List<InterviewSubmissionResponse> getAnswerHistory(UUID userId, UUID questionId) {
        findUser(userId);
        List<InterviewAnswerSubmission> submissions = questionId != null
                ? submissionRepository.findByUserIdAndQuestionIdOrderBySubmittedAtDesc(userId, questionId)
                : submissionRepository.findByUserIdWithQuestionOrderBySubmittedAtDesc(userId);
        return submissions.stream()
                .map(s -> toSubmissionResponse(s, null))
                .toList();
    }

    @Transactional
    public void deleteSubmission(UUID userId, UUID submissionId) {
        findUser(userId);
        InterviewAnswerSubmission submission = submissionRepository.findByIdAndUserId(submissionId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Interview answer submission not found."));
        submissionRepository.delete(submission);
    }

    private InterviewSubmissionResponse toSubmissionResponse(
            InterviewAnswerSubmission submission,
            String aiUnavailableNotice) {
        InterviewQuestion q = submission.getQuestion();
        return InterviewSubmissionResponse.builder()
                .id(submission.getId())
                .questionId(q.getId())
                .questionText(q.getQuestionText())
                .category(q.getCategory())
                .categoryLabel(q.getCategory().getDisplayName())
                .difficulty(q.getDifficulty())
                .targetRole(q.getTargetRole())
                .answerText(submission.getAnswerText())
                .wordCount(submission.getWordCount())
                .practiceDurationSeconds(submission.getPracticeDurationSeconds())
                .evaluationMode(submission.getEvaluationMode())
                .aiScore(submission.getAiScore())
                .rating(submission.getRating())
                .feedbackSummary(submission.getFeedbackSummary())
                .strengths(submission.getStrengths() != null ? submission.getStrengths() : Collections.emptyList())
                .improvements(submission.getImprovements() != null ? submission.getImprovements() : Collections.emptyList())
                .modelUsed(submission.getModelUsed())
                .aiUnavailableNotice(aiUnavailableNotice)
                .sampleAnswerPoints(q.getSampleAnswerPoints() != null ? q.getSampleAnswerPoints() : Collections.emptyList())
                .evaluationCriteria(q.getEvaluationCriteria() != null ? q.getEvaluationCriteria() : Collections.emptyList())
                .submittedAt(submission.getSubmittedAt())
                .build();
    }

    private boolean matchesIgnoreCaseFilter(String actual, String filter) {
        if (filter == null || filter.isBlank() || "all".equalsIgnoreCase(filter.trim())) {
            return true;
        }
        return actual != null && actual.trim().toLowerCase(Locale.ROOT)
                .equals(filter.trim().toLowerCase(Locale.ROOT));
    }

    private User findUser(UUID userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
    }
}
