package com.careeriq.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Convert;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "resume_analyses")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ResumeAnalysis {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "file_name", nullable = false, length = 255)
    private String fileName;

    @Column(name = "file_size_bytes", nullable = false)
    private Long fileSizeBytes;

    @Column(name = "word_count", nullable = false)
    private Integer wordCount;

    @Column(name = "job_description", columnDefinition = "TEXT")
    private String jobDescription;

    @Column(nullable = false)
    private Integer score;

    @Column(name = "score_explanation", columnDefinition = "TEXT", nullable = false)
    private String scoreExplanation;

    @Column(name = "overall_impression", columnDefinition = "TEXT", nullable = false)
    private String overallImpression;

    @Convert(converter = StringListConverter.class)
    @Column(name = "strengths_json", columnDefinition = "TEXT", nullable = false)
    private List<String> strengths;

    @Convert(converter = StringListConverter.class)
    @Column(name = "weaknesses_json", columnDefinition = "TEXT", nullable = false)
    private List<String> weaknesses;

    @Convert(converter = StringListConverter.class)
    @Column(name = "concrete_fixes_json", columnDefinition = "TEXT", nullable = false)
    private List<String> concreteFixes;

    @Convert(converter = StringListConverter.class)
    @Column(name = "skills_detected_json", columnDefinition = "TEXT", nullable = false)
    private List<String> skillsDetected;

    @Column(name = "model_used", nullable = false, length = 100)
    private String modelUsed;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = Instant.now();
    }
}
