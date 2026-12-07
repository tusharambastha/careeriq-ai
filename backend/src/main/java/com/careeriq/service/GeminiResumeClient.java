package com.careeriq.service;

import com.careeriq.dto.GeminiInterviewEvaluation;
import com.careeriq.dto.GeminiJobMatchItem;
import com.careeriq.dto.GeminiResumeFeedback;
import com.careeriq.entity.InterviewQuestion;
import com.careeriq.entity.JobPosting;
import com.careeriq.exception.AiConfigurationException;
import com.careeriq.exception.AiServiceException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.ArrayList;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.regex.Pattern;

@Slf4j
@Service
public class GeminiResumeClient {

    private static final int MAX_RESUME_CHARS = 24_000;
    private static final int MAX_JD_CHARS = 6_000;
    private static final Pattern KEY_PATTERN = Pattern.compile("(?:AIza[0-9A-Za-z_-]{10,}|AQ\\.[0-9A-Za-z._-]{10,}|(?i)(?:api_?key|key)=[^&\\s]+)");
    private static final List<String> PREFERRED_MODELS = List.of(
            "gemini-3.5-flash-lite",
            "gemini-3.1-flash-lite",
            "gemini-3.5-flash",
            "gemini-3.6-flash",
            "gemini-3.8-flash",
            "gemini-3-flash",
            "gemini-3.0-flash",
            "gemini-2.5-flash",
            "gemini-2.5-flash-lite"
    );
    private static final TypeReference<List<GeminiJobMatchItem>> JOB_MATCH_LIST_TYPE = new TypeReference<>() {};

    private final String apiKey;
    private volatile String model;
    private final String baseUrl;
    private final JsonMapper jsonMapper;
    private final HttpClient httpClient;

    public GeminiResumeClient(
            @Value("${app.gemini.api-key:}") String apiKey,
            @Value("${app.gemini.model:gemini-2.5-flash-lite}") String model,
            @Value("${app.gemini.base-url:https://generativelanguage.googleapis.com}") String baseUrl,
            JsonMapper jsonMapper) {
        this.apiKey = apiKey == null ? "" : apiKey.trim();
        this.model = normalizeModelId((model == null || model.isBlank()) ? "gemini-2.5-flash-lite" : model);
        this.baseUrl = (baseUrl == null || baseUrl.isBlank())
                ? "https://generativelanguage.googleapis.com"
                : baseUrl.trim().replaceAll("/+$", "");
        this.jsonMapper = jsonMapper;
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(15))
                .build();
    }

    public boolean isConfigured() {
        return !apiKey.isEmpty();
    }

    public String getModelName() {
        return model;
    }

    public GeminiResumeFeedback analyzeResume(String resumeText, String jobDescription) {
        String prompt = buildResumePrompt(truncate(resumeText, MAX_RESUME_CHARS), truncate(jobDescription, MAX_JD_CHARS));
        String jsonText = sendGenerateContentPrompt(prompt);

        try {
            GeminiResumeFeedback feedback = jsonMapper.readValue(jsonText, GeminiResumeFeedback.class);
            if (feedback == null) {
                throw new AiServiceException("Gemini AI returned an empty analysis payload.");
            }

            int rawScore = feedback.getScore() != null ? feedback.getScore() : 0;
            int boundedScore = Math.max(0, Math.min(100, rawScore));

            return GeminiResumeFeedback.builder()
                    .score(boundedScore)
                    .scoreExplanation(nonBlankOrDefault(
                            feedback.getScoreExplanation(),
                            "Score reflects resume clarity, quantified impact, technical depth, and ATS readability."
                    ))
                    .overallImpression(nonBlankOrDefault(
                            feedback.getOverallImpression(),
                            "Resume parsed and reviewed successfully."
                    ))
                    .strengths(nonNullList(feedback.getStrengths()))
                    .weaknesses(nonNullList(feedback.getWeaknesses()))
                    .concreteFixes(nonNullList(feedback.getConcreteFixes()))
                    .skillsDetected(nonNullList(feedback.getSkillsDetected()))
                    .build();
        } catch (AiServiceException ex) {
            throw ex;
        } catch (Exception ex) {
            log.error("Failed to parse Gemini JSON output", ex);
            throw new AiServiceException("Failed to parse structured feedback from Gemini AI.", ex);
        }
    }

    public Map<String, GeminiJobMatchItem> evaluateJobMatches(
            List<String> candidateSkills,
            String resumeSummary,
            List<JobPosting> jobs) {
        if (jobs == null || jobs.isEmpty()) {
            return Collections.emptyMap();
        }

        String prompt = buildJobMatchPrompt(candidateSkills, resumeSummary, jobs);
        String jsonText = sendGenerateContentPrompt(prompt);

        try {
            List<GeminiJobMatchItem> items = jsonMapper.readValue(jsonText, JOB_MATCH_LIST_TYPE);
            if (items == null) {
                return Collections.emptyMap();
            }
            Map<String, GeminiJobMatchItem> result = new LinkedHashMap<>();
            for (GeminiJobMatchItem item : items) {
                if (item != null && item.getJobId() != null) {
                    int score = item.getMatchScore() != null ? Math.max(0, Math.min(100, item.getMatchScore())) : 0;
                    result.put(item.getJobId(), GeminiJobMatchItem.builder()
                            .jobId(item.getJobId())
                            .matchScore(score)
                            .matchedSkills(nonNullList(item.getMatchedSkills()))
                            .missingSkills(nonNullList(item.getMissingSkills()))
                            .matchExplanation(nonBlankOrDefault(
                                    item.getMatchExplanation(),
                                    "Evaluated against candidate resume skills and job requirements."
                            ))
                            .build());
                }
            }
            return result;
        } catch (Exception ex) {
            log.error("Failed to parse Gemini job match JSON output", ex);
            throw new AiServiceException("Failed to parse job match output from Gemini AI.", ex);
        }
    }

    public GeminiInterviewEvaluation evaluateInterviewAnswer(InterviewQuestion question, String answerText) {
        String prompt = buildInterviewEvaluationPrompt(question, truncate(answerText, 8_000));
        String jsonText = sendGenerateContentPrompt(prompt);

        try {
            GeminiInterviewEvaluation evaluation = jsonMapper.readValue(jsonText, GeminiInterviewEvaluation.class);
            if (evaluation == null) {
                throw new AiServiceException("Gemini AI returned an empty interview evaluation.");
            }
            int rawScore = evaluation.getScore() != null ? evaluation.getScore() : 0;
            int boundedScore = Math.max(0, Math.min(100, rawScore));

            return GeminiInterviewEvaluation.builder()
                    .score(boundedScore)
                    .rating(nonBlankOrDefault(evaluation.getRating(), "Reviewed"))
                    .feedbackSummary(nonBlankOrDefault(
                            evaluation.getFeedbackSummary(),
                            "Answer reviewed against the interview question and evaluation criteria."
                    ))
                    .strengths(nonNullList(evaluation.getStrengths()))
                    .improvements(nonNullList(evaluation.getImprovements()))
                    .build();
        } catch (AiServiceException ex) {
            throw ex;
        } catch (Exception ex) {
            log.error("Failed to parse Gemini interview evaluation output", ex);
            throw new AiServiceException("Failed to parse interview evaluation output from Gemini AI.", ex);
        }
    }

    private String sendGenerateContentPrompt(String prompt) {
        if (apiKey.isEmpty()) {
            throw new AiConfigurationException(
                    "Gemini API key is not configured on the server. Set GEMINI_API_KEY (or GOOGLE_API_KEY) and restart the backend."
            );
        }

        Map<String, Object> requestBody = new LinkedHashMap<>();
        requestBody.put("contents", List.of(
                Map.of("parts", List.of(Map.of("text", prompt)))
        ));
        requestBody.put("generationConfig", Map.of(
                "temperature", 0.3,
                "responseMimeType", "application/json"
        ));

        String payload = jsonMapper.writeValueAsString(requestBody);
        String currentModel = this.model;
        HttpResponse<String> response = executeGenerateContent(currentModel, payload);

        if (response.statusCode() == 404) {
            String initialError = extractSanitizedErrorMessage(response.body());
            log.warn("Gemini API returned HTTP 404 for model {}{}",
                    currentModel,
                    initialError.isEmpty() ? "" : ": " + initialError);

            String discovered = discoverAccessibleModel(currentModel);
            if (discovered != null && !discovered.equals(currentModel)) {
                log.info("Switching Gemini model from '{}' to accessible generateContent model '{}'", currentModel, discovered);
                this.model = discovered;
                response = executeGenerateContent(discovered, payload);
                currentModel = discovered;
            }
        } else if (response.statusCode() == 503) {
            String initialError = extractSanitizedErrorMessage(response.body());
            log.warn("Gemini API returned HTTP 503 for model {}{}; probing fallback model",
                    currentModel,
                    initialError.isEmpty() ? "" : ": " + initialError);

            String discovered = discoverAccessibleModel(currentModel);
            if (discovered != null && !discovered.equals(currentModel)) {
                log.info("Retrying Gemini request using fallback model '{}'", discovered);
                response = executeGenerateContent(discovered, payload);
                currentModel = discovered;
            }
        }

        if (response.statusCode() < 200 || response.statusCode() >= 300) {
            String detail = extractSanitizedErrorMessage(response.body());
            log.warn("Gemini API returned HTTP {} for model {}{}",
                    response.statusCode(),
                    currentModel,
                    detail.isEmpty() ? "" : ": " + detail);
            String msg = "Gemini AI request failed (HTTP " + response.statusCode() + ")"
                    + (detail.isEmpty() ? ". Verify your GEMINI_API_KEY, model, and quota." : ": " + detail);
            throw new AiServiceException(msg);
        }

        try {
            JsonNode root = jsonMapper.readTree(response.body());
            JsonNode textNode = root.path("candidates").path(0).path("content").path("parts").path(0).path("text");
            if (textNode.isMissingNode() || textNode.asString().isBlank()) {
                throw new AiServiceException("Gemini AI returned an empty response.");
            }
            return stripMarkdownFences(textNode.asString());
        } catch (AiServiceException ex) {
            throw ex;
        } catch (Exception ex) {
            log.error("Failed to unwrap Gemini API envelope", ex);
            throw new AiServiceException("Unexpected response format from Gemini AI.", ex);
        }
    }

    private HttpResponse<String> executeGenerateContent(String targetModel, String payload) {
        String cleanModel = normalizeModelId(targetModel);
        String endpoint = String.format("%s/v1beta/models/%s:generateContent", baseUrl, cleanModel);

        HttpRequest httpRequest = HttpRequest.newBuilder()
                .uri(URI.create(endpoint))
                .timeout(Duration.ofSeconds(45))
                .header("Content-Type", "application/json")
                .header("x-goog-api-key", apiKey)
                .POST(HttpRequest.BodyPublishers.ofString(payload))
                .build();

        try {
            return httpClient.send(httpRequest, HttpResponse.BodyHandlers.ofString());
        } catch (InterruptedException ex) {
            Thread.currentThread().interrupt();
            throw new AiServiceException("Gemini API request was interrupted.", ex);
        } catch (IOException ex) {
            log.error("Failed to reach Gemini API", ex);
            throw new AiServiceException("Could not reach Gemini AI service. Please try again shortly.", ex);
        }
    }

    public List<String> listGenerateContentModels() {
        if (apiKey.isEmpty()) {
            return Collections.emptyList();
        }
        String endpoint = String.format("%s/v1beta/models?pageSize=100", baseUrl);
        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(endpoint))
                .timeout(Duration.ofSeconds(15))
                .header("x-goog-api-key", apiKey)
                .GET()
                .build();

        try {
            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() < 200 || response.statusCode() >= 300) {
                String detail = extractSanitizedErrorMessage(response.body());
                log.warn("Gemini models.list returned HTTP {}{}",
                        response.statusCode(),
                        detail.isEmpty() ? "" : ": " + detail);
                return Collections.emptyList();
            }

            JsonNode root = jsonMapper.readTree(response.body());
            JsonNode modelsNode = root.path("models");
            if (!modelsNode.isArray()) {
                return Collections.emptyList();
            }

            List<String> available = new ArrayList<>();
            for (JsonNode node : modelsNode) {
                String name = normalizeModelId(node.path("name").asString(""));
                if (name.isEmpty()) {
                    continue;
                }
                JsonNode methods = node.path("supportedGenerationMethods");
                boolean supportsGenerate = false;
                if (methods.isArray()) {
                    for (JsonNode m : methods) {
                        if ("generateContent".equals(m.asString(""))) {
                            supportsGenerate = true;
                            break;
                        }
                    }
                }
                if (supportsGenerate) {
                    available.add(name);
                }
            }
            return available;
        } catch (InterruptedException ex) {
            Thread.currentThread().interrupt();
            return Collections.emptyList();
        } catch (Exception ex) {
            log.warn("Unable to inspect Gemini models.list endpoint: {}", ex.getMessage());
            return Collections.emptyList();
        }
    }

    private String discoverAccessibleModel(String failedModel) {
        List<String> available = listGenerateContentModels();
        if (available.isEmpty()) {
            return null;
        }
        String normalizedFailed = normalizeModelId(failedModel);

        for (String preferred : PREFERRED_MODELS) {
            if (!preferred.equals(normalizedFailed) && available.contains(preferred)) {
                return preferred;
            }
        }
        for (String candidate : available) {
            String lower = candidate.toLowerCase(Locale.ROOT);
            if (!candidate.equals(normalizedFailed) && lower.contains("gemini") && lower.contains("flash-lite")) {
                return candidate;
            }
        }
        for (String candidate : available) {
            String lower = candidate.toLowerCase(Locale.ROOT);
            if (!candidate.equals(normalizedFailed) && lower.contains("gemini") && lower.contains("flash")) {
                return candidate;
            }
        }
        for (String candidate : available) {
            if (!candidate.equals(normalizedFailed) && candidate.toLowerCase(Locale.ROOT).contains("gemini")) {
                return candidate;
            }
        }
        return null;
    }

    private String extractSanitizedErrorMessage(String responseBody) {
        if (responseBody == null || responseBody.isBlank()) {
            return "";
        }
        String rawMessage = "";
        try {
            JsonNode root = jsonMapper.readTree(responseBody);
            rawMessage = root.path("error").path("message").asString("");
        } catch (Exception ignored) {
            rawMessage = "";
        }
        if (rawMessage.isBlank()) {
            return "";
        }
        String sanitized = rawMessage.replace('\r', ' ').replace('\n', ' ').trim();
        if (!apiKey.isEmpty()) {
            sanitized = sanitized.replace(apiKey, "[REDACTED]");
        }
        sanitized = KEY_PATTERN.matcher(sanitized).replaceAll("[REDACTED]");
        return sanitized.length() <= 240 ? sanitized : sanitized.substring(0, 240) + "...";
    }

    private String normalizeModelId(String rawModel) {
        if (rawModel == null) {
            return "";
        }
        String trimmed = rawModel.trim();
        if (trimmed.startsWith("models/")) {
            return trimmed.substring("models/".length());
        }
        return trimmed;
    }

    private String buildResumePrompt(String resumeText, String jobDescription) {
        StringBuilder sb = new StringBuilder();
        sb.append("You are a strict but helpful technical resume reviewer for CareerIQ.\n");
        sb.append("Analyze the resume below honestly and specifically based ONLY on its actual content.\n");
        sb.append("Return ONLY valid JSON with these exact keys:\n");
        sb.append("- \"score\": integer from 0 to 100\n");
        sb.append("- \"scoreExplanation\": 2-3 sentences clearly explaining how you calculated the score (weighting structure/ATS readability 25%, quantified impact 30%, technical skills & depth 25%, and role relevance 20%)\n");
        sb.append("- \"overallImpression\": 2-3 sentence honest summary\n");
        sb.append("- \"strengths\": array of 3 to 5 specific strength bullet points\n");
        sb.append("- \"weaknesses\": array of 3 to 5 specific missing or weak areas\n");
        sb.append("- \"concreteFixes\": array of exactly 5 concrete, actionable fixes the candidate should make today\n");
        sb.append("- \"skillsDetected\": array of concrete technical and professional skills found in the resume\n\n");

        if (jobDescription != null && !jobDescription.isBlank()) {
            sb.append("Target Job Description (factor role alignment into scoreExplanation, weaknesses, and concreteFixes):\n");
            sb.append(jobDescription).append("\n\n");
        }

        sb.append("Resume Text:\n");
        sb.append(resumeText);
        return sb.toString();
    }

    private String buildJobMatchPrompt(List<String> candidateSkills, String resumeSummary, List<JobPosting> jobs) {
        StringBuilder sb = new StringBuilder();
        sb.append("You are CareerIQ's job matching engine.\n");
        sb.append("Compare the candidate's skills and summary against each job posting.\n");
        sb.append("Return ONLY a valid JSON array where each object has exact keys:\n");
        sb.append("- \"jobId\": exact UUID string of the job\n");
        sb.append("- \"matchScore\": integer 0 to 100\n");
        sb.append("- \"matchedSkills\": array of job requiredSkills the candidate demonstrates\n");
        sb.append("- \"missingSkills\": array of job requiredSkills the candidate lacks\n");
        sb.append("- \"matchExplanation\": 1-2 sentence honest explanation referencing actual matched and missing skills\n\n");
        sb.append("Candidate Skills: ").append(String.join(", ", candidateSkills)).append("\n");
        if (resumeSummary != null && !resumeSummary.isBlank()) {
            sb.append("Candidate Summary: ").append(truncate(resumeSummary, 1000)).append("\n");
        }
        sb.append("\nJobs:\n");
        for (JobPosting job : jobs) {
            sb.append("- jobId: ").append(job.getId()).append("\n");
            sb.append("  title: ").append(job.getTitle()).append("\n");
            sb.append("  company: ").append(job.getCompany()).append("\n");
            sb.append("  experienceLevel: ").append(job.getExperienceLevel()).append("\n");
            sb.append("  requiredSkills: ").append(String.join(", ", nonNullList(job.getRequiredSkills()))).append("\n");
            sb.append("  requirements: ").append(String.join("; ", nonNullList(job.getRequirements()))).append("\n");
        }
        return sb.toString();
    }

    private String buildInterviewEvaluationPrompt(InterviewQuestion question, String answerText) {
        StringBuilder sb = new StringBuilder();
        sb.append("You are an honest, constructive technical & behavioral interview coach for CareerIQ.\n");
        sb.append("Evaluate the candidate's answer strictly against the prompt and criteria below.\n");
        sb.append("Return ONLY valid JSON with these exact keys:\n");
        sb.append("- \"score\": integer from 0 to 100\n");
        sb.append("- \"rating\": short label such as \"Strong Response\", \"Good Foundation\", or \"Needs More Detail\"\n");
        sb.append("- \"feedbackSummary\": 2-3 sentence honest summary referencing specific strengths and gaps\n");
        sb.append("- \"strengths\": array of 2 to 4 specific strengths present in the candidate's answer\n");
        sb.append("- \"improvements\": array of 2 to 4 specific missing points or concrete improvements\n\n");
        sb.append("Category: ").append(question.getCategory().getDisplayName()).append("\n");
        sb.append("Difficulty: ").append(question.getDifficulty()).append("\n");
        sb.append("Question: ").append(question.getQuestionText()).append("\n");
        sb.append("Evaluation Criteria: ").append(String.join("; ", nonNullList(question.getEvaluationCriteria()))).append("\n");
        sb.append("Reference Key Points: ").append(String.join("; ", nonNullList(question.getSampleAnswerPoints()))).append("\n\n");
        sb.append("Candidate Answer:\n").append(answerText);
        return sb.toString();
    }

    private String stripMarkdownFences(String raw) {
        String trimmed = raw.trim();
        if (trimmed.startsWith("```")) {
            int firstNewline = trimmed.indexOf('\n');
            if (firstNewline != -1) {
                trimmed = trimmed.substring(firstNewline + 1);
            }
            if (trimmed.endsWith("```")) {
                trimmed = trimmed.substring(0, trimmed.length() - 3);
            }
        }
        return trimmed.trim();
    }

    private String truncate(String text, int maxChars) {
        if (text == null) return "";
        String trimmed = text.trim();
        return trimmed.length() <= maxChars ? trimmed : trimmed.substring(0, maxChars);
    }

    private List<String> nonNullList(List<String> list) {
        return list == null ? Collections.emptyList() : list;
    }

    private String nonBlankOrDefault(String value, String fallback) {
        return (value == null || value.isBlank()) ? fallback : value.trim();
    }
}
