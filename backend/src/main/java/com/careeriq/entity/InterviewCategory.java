package com.careeriq.entity;

import com.careeriq.exception.BadRequestException;

import java.util.Locale;

public enum InterviewCategory {
    JAVA("Java"),
    SPRING_BOOT("Spring Boot"),
    SQL("SQL"),
    DSA("DSA"),
    HR("HR"),
    BEHAVIORAL("Behavioral");

    private final String displayName;

    InterviewCategory(String displayName) {
        this.displayName = displayName;
    }

    public String getDisplayName() {
        return displayName;
    }

    public static InterviewCategory fromInput(String raw) {
        if (raw == null || raw.isBlank()) {
            throw new BadRequestException("Interview category cannot be blank.");
        }
        String normalized = raw.trim().toLowerCase(Locale.ROOT)
                .replace('_', ' ')
                .replace('-', ' ');
        return switch (normalized) {
            case "java" -> JAVA;
            case "spring boot", "springboot" -> SPRING_BOOT;
            case "sql" -> SQL;
            case "dsa", "data structures", "algorithms" -> DSA;
            case "hr" -> HR;
            case "behavioral", "behavioural" -> BEHAVIORAL;
            default -> throw new BadRequestException(
                    "Unsupported interview category '" + raw + "'. Supported: Java, Spring Boot, SQL, DSA, HR, Behavioral.");
        };
    }
}
