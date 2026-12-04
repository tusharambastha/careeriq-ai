package com.careeriq.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Convert;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "interview_questions")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class InterviewQuestion {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private InterviewCategory category;

    @Column(name = "target_role_name", nullable = false, length = 120)
    private String targetRole;

    @Column(nullable = false, length = 30)
    private String difficulty;

    @Column(name = "question_text", columnDefinition = "TEXT", nullable = false)
    private String questionText;

    @Column(name = "guidance_context", columnDefinition = "TEXT", nullable = false)
    private String guidanceContext;

    @Convert(converter = StringListConverter.class)
    @Column(name = "sample_answer_points_json", columnDefinition = "TEXT", nullable = false)
    @Builder.Default
    private List<String> sampleAnswerPoints = new ArrayList<>();

    @Convert(converter = StringListConverter.class)
    @Column(name = "evaluation_criteria_json", columnDefinition = "TEXT", nullable = false)
    @Builder.Default
    private List<String> evaluationCriteria = new ArrayList<>();

    @Column(name = "question_order", nullable = false)
    private Integer questionOrder;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = Instant.now();
    }
}
