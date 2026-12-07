package com.careeriq.service;

import com.careeriq.dto.GeminiResumeFeedback;
import com.careeriq.exception.AiConfigurationException;
import com.careeriq.exception.AiServiceException;
import com.sun.net.httpserver.HttpServer;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.json.JsonMapper;

import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.atomic.AtomicReference;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class GeminiResumeClientTest {

    private final JsonMapper jsonMapper = JsonMapper.builder().build();

    @Test
    void throwsAiConfigurationExceptionWhenApiKeyMissing() {
        GeminiResumeClient client = new GeminiResumeClient(
                "",
                "gemini-2.5-flash-lite",
                "https://generativelanguage.googleapis.com",
                jsonMapper
        );

        assertThatThrownBy(() -> client.analyzeResume("Java developer resume", null))
                .isInstanceOf(AiConfigurationException.class)
                .hasMessageContaining("GEMINI_API_KEY");
    }

    @Test
    void sendsHeaderKeyAndParsesStructuredJsonResponse() throws Exception {
        AtomicReference<String> capturedHeaderKey = new AtomicReference<>();
        AtomicReference<String> capturedUri = new AtomicReference<>();

        String modelJson = """
                {
                  "score": 84,
                  "scoreExplanation": "Strong backend fundamentals with room for more metrics.",
                  "overallImpression": "Solid entry-level full-stack resume.",
                  "strengths": ["Clear project structure", "Relevant Java stack"],
                  "weaknesses": ["Few quantified latency/user metrics"],
                  "concreteFixes": ["Fix 1", "Fix 2", "Fix 3", "Fix 4", "Fix 5"],
                  "skillsDetected": ["Java", "Spring Boot", "PostgreSQL", "React"]
                }
                """;

        String geminiApiPayload = jsonMapper.writeValueAsString(
                java.util.Map.of(
                        "candidates", java.util.List.of(
                                java.util.Map.of(
                                        "content", java.util.Map.of(
                                                "parts", java.util.List.of(
                                                        java.util.Map.of("text", modelJson)
                                                )
                                        )
                                )
                        )
                )
        );

        HttpServer server = HttpServer.create(new InetSocketAddress(0), 0);
        server.createContext("/v1beta/models/gemini-2.5-flash-lite:generateContent", exchange -> {
            capturedHeaderKey.set(exchange.getRequestHeaders().getFirst("x-goog-api-key"));
            capturedUri.set(exchange.getRequestURI().toString());
            byte[] respBytes = geminiApiPayload.getBytes(StandardCharsets.UTF_8);
            exchange.getResponseHeaders().add("Content-Type", "application/json");
            exchange.sendResponseHeaders(200, respBytes.length);
            try (OutputStream os = exchange.getResponseBody()) {
                os.write(respBytes);
            }
        });
        server.start();

        try {
            String baseUrl = "http://localhost:" + server.getAddress().getPort();
            GeminiResumeClient client = new GeminiResumeClient(
                    "test-secret-api-key",
                    "gemini-2.5-flash-lite",
                    baseUrl,
                    jsonMapper
            );

            GeminiResumeFeedback feedback = client.analyzeResume("Java Spring Boot PostgreSQL", "Backend Intern");

            assertThat(capturedHeaderKey.get()).isEqualTo("test-secret-api-key");
            assertThat(capturedUri.get()).doesNotContain("test-secret-api-key");
            assertThat(feedback.getScore()).isEqualTo(84);
            assertThat(feedback.getOverallImpression()).contains("Solid entry-level");
            assertThat(feedback.getConcreteFixes()).hasSize(5);
            assertThat(feedback.getSkillsDetected()).contains("Java", "Spring Boot", "PostgreSQL");
        } finally {
            server.stop(0);
        }
    }

    @Test
    void throwsAiServiceExceptionOnUpstreamError() throws Exception {
        HttpServer server = HttpServer.create(new InetSocketAddress(0), 0);
        server.createContext("/v1beta/models/gemini-2.5-flash-lite:generateContent", exchange -> {
            byte[] respBytes = "{\"error\":\"quota exceeded\"}".getBytes(StandardCharsets.UTF_8);
            exchange.sendResponseHeaders(429, respBytes.length);
            try (OutputStream os = exchange.getResponseBody()) {
                os.write(respBytes);
            }
        });
        server.start();

        try {
            String baseUrl = "http://localhost:" + server.getAddress().getPort();
            GeminiResumeClient client = new GeminiResumeClient(
                    "test-secret-api-key",
                    "gemini-2.5-flash-lite",
                    baseUrl,
                    jsonMapper
            );

            assertThatThrownBy(() -> client.analyzeResume("Java Spring Boot", null))
                    .isInstanceOf(AiServiceException.class)
                    .hasMessageContaining("HTTP 429");
        } finally {
            server.stop(0);
        }
    }

    @Test
    void extractsAndSanitizesGoogleErrorMessageOn404WithoutAccessibleFallback() throws Exception {
        HttpServer server = HttpServer.create(new InetSocketAddress(0), 0);
        server.createContext("/v1beta/models", exchange -> {
            if ("GET".equals(exchange.getRequestMethod())) {
                byte[] emptyModels = "{\"models\":[]}".getBytes(StandardCharsets.UTF_8);
                exchange.getResponseHeaders().add("Content-Type", "application/json");
                exchange.sendResponseHeaders(200, emptyModels.length);
                try (OutputStream os = exchange.getResponseBody()) {
                    os.write(emptyModels);
                }
                return;
            }
            String errBody = """
                    {"error":{"code":404,"message":"models/gemini-2.5-flash-lite is not found for key test-secret-api-key"}}
                    """;
            byte[] respBytes = errBody.getBytes(StandardCharsets.UTF_8);
            exchange.getResponseHeaders().add("Content-Type", "application/json");
            exchange.sendResponseHeaders(404, respBytes.length);
            try (OutputStream os = exchange.getResponseBody()) {
                os.write(respBytes);
            }
        });
        server.start();

        try {
            String baseUrl = "http://localhost:" + server.getAddress().getPort();
            GeminiResumeClient client = new GeminiResumeClient(
                    "test-secret-api-key",
                    "gemini-2.5-flash-lite",
                    baseUrl,
                    jsonMapper
            );

            assertThatThrownBy(() -> client.analyzeResume("Java Spring Boot", null))
                    .isInstanceOf(AiServiceException.class)
                    .hasMessageContaining("HTTP 404")
                    .hasMessageContaining("is not found")
                    .hasMessageContaining("[REDACTED]")
                    .hasMessageNotContaining("test-secret-api-key");
        } finally {
            server.stop(0);
        }
    }

    @Test
    void discoversAccessibleGenerateContentModelViaModelsListOn404() throws Exception {
        String modelJson = """
                {
                  "score": 90,
                  "scoreExplanation": "Strong match.",
                  "overallImpression": "Solid resume.",
                  "strengths": ["Java"],
                  "weaknesses": ["Metrics"],
                  "concreteFixes": ["1", "2", "3", "4", "5"],
                  "skillsDetected": ["Java", "Spring Boot"]
                }
                """;
        String geminiApiPayload = jsonMapper.writeValueAsString(
                java.util.Map.of(
                        "candidates", java.util.List.of(
                                java.util.Map.of(
                                        "content", java.util.Map.of(
                                                "parts", java.util.List.of(java.util.Map.of("text", modelJson))
                                        )
                                )
                        )
                )
        );
        String modelsListPayload = """
                {
                  "models": [
                    {"name": "models/text-embedding-004", "supportedGenerationMethods": ["embedContent"]},
                    {"name": "models/gemini-3.5-flash-lite", "supportedGenerationMethods": ["generateContent", "countTokens"]},
                    {"name": "models/gemini-3.1-flash-lite", "supportedGenerationMethods": ["generateContent"]}
                  ]
                }
                """;

        HttpServer server = HttpServer.create(new InetSocketAddress(0), 0);
        server.createContext("/v1beta/models", exchange -> {
            String path = exchange.getRequestURI().getPath();
            exchange.getResponseHeaders().add("Content-Type", "application/json");
            if ("GET".equals(exchange.getRequestMethod()) && "/v1beta/models".equals(path)) {
                byte[] bytes = modelsListPayload.getBytes(StandardCharsets.UTF_8);
                exchange.sendResponseHeaders(200, bytes.length);
                try (OutputStream os = exchange.getResponseBody()) {
                    os.write(bytes);
                }
            } else if (path.contains("gemini-2.5-flash-lite:generateContent")) {
                byte[] bytes = "{\"error\":{\"message\":\"models/gemini-2.5-flash-lite is not found\"}}".getBytes(StandardCharsets.UTF_8);
                exchange.sendResponseHeaders(404, bytes.length);
                try (OutputStream os = exchange.getResponseBody()) {
                    os.write(bytes);
                }
            } else if (path.contains("gemini-3.5-flash-lite:generateContent")) {
                byte[] bytes = geminiApiPayload.getBytes(StandardCharsets.UTF_8);
                exchange.sendResponseHeaders(200, bytes.length);
                try (OutputStream os = exchange.getResponseBody()) {
                    os.write(bytes);
                }
            } else {
                exchange.sendResponseHeaders(404, 0);
                exchange.getResponseBody().close();
            }
        });
        server.start();

        try {
            String baseUrl = "http://localhost:" + server.getAddress().getPort();
            GeminiResumeClient client = new GeminiResumeClient(
                    "test-secret-api-key",
                    "gemini-2.5-flash-lite",
                    baseUrl,
                    jsonMapper
            );

            GeminiResumeFeedback feedback = client.analyzeResume("Java Spring Boot resume", null);
            assertThat(feedback.getScore()).isEqualTo(90);
            assertThat(client.getModelName()).isEqualTo("gemini-3.5-flash-lite");
        } finally {
            server.stop(0);
        }
    }

    @Test
    void retriesWithAccessibleFallbackModelWhenPrimaryReturns503() throws Exception {
        String modelJson = """
                {
                  "score": 87,
                  "scoreExplanation": "Recovered cleanly via fallback model.",
                  "overallImpression": "Strong Java backend resume.",
                  "strengths": ["Spring Boot", "PostgreSQL"],
                  "weaknesses": ["Add metrics"],
                  "concreteFixes": ["1", "2", "3", "4", "5"],
                  "skillsDetected": ["Java", "Spring Boot"]
                }
                """;
        String geminiApiPayload = jsonMapper.writeValueAsString(
                java.util.Map.of(
                        "candidates", java.util.List.of(
                                java.util.Map.of(
                                        "content", java.util.Map.of(
                                                "parts", java.util.List.of(java.util.Map.of("text", modelJson))
                                        )
                                )
                        )
                )
        );
        String modelsListPayload = """
                {
                  "models": [
                    {"name": "models/gemini-2.5-flash-lite", "supportedGenerationMethods": ["generateContent"]},
                    {"name": "models/gemini-2.5-flash", "supportedGenerationMethods": ["generateContent"]}
                  ]
                }
                """;

        HttpServer server = HttpServer.create(new InetSocketAddress(0), 0);
        server.createContext("/v1beta/models", exchange -> {
            String path = exchange.getRequestURI().getPath();
            exchange.getResponseHeaders().add("Content-Type", "application/json");
            if ("GET".equals(exchange.getRequestMethod()) && "/v1beta/models".equals(path)) {
                byte[] bytes = modelsListPayload.getBytes(StandardCharsets.UTF_8);
                exchange.sendResponseHeaders(200, bytes.length);
                try (OutputStream os = exchange.getResponseBody()) {
                    os.write(bytes);
                }
            } else if (path.contains("gemini-2.5-flash-lite:generateContent")) {
                byte[] bytes = "{\"error\":{\"message\":\"This model is currently experiencing high demand.\"}}".getBytes(StandardCharsets.UTF_8);
                exchange.sendResponseHeaders(503, bytes.length);
                try (OutputStream os = exchange.getResponseBody()) {
                    os.write(bytes);
                }
            } else if (path.contains("gemini-2.5-flash:generateContent")) {
                byte[] bytes = geminiApiPayload.getBytes(StandardCharsets.UTF_8);
                exchange.sendResponseHeaders(200, bytes.length);
                try (OutputStream os = exchange.getResponseBody()) {
                    os.write(bytes);
                }
            } else {
                exchange.sendResponseHeaders(404, 0);
                exchange.getResponseBody().close();
            }
        });
        server.start();

        try {
            String baseUrl = "http://localhost:" + server.getAddress().getPort();
            GeminiResumeClient client = new GeminiResumeClient(
                    "test-secret-api-key",
                    "gemini-2.5-flash-lite",
                    baseUrl,
                    jsonMapper
            );

            GeminiResumeFeedback feedback = client.analyzeResume("Java Spring Boot resume", null);
            assertThat(feedback.getScore()).isEqualTo(87);
            assertThat(client.getModelName()).isEqualTo("gemini-2.5-flash-lite");
        } finally {
            server.stop(0);
        }
    }
}
