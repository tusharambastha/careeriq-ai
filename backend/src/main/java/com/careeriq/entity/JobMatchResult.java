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
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Entity
@Table(
        name = "job_matches",
        uniqueConstraints = @UniqueConstraint(name = "uk_job_matches_user_job", columnNames = {"user_id", "job_id"})
)
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class JobMatchResult {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "job_id", nullable = false)
    private JobPosting job;

    @Column(name = "resume_analysis_id")
    private UUID resumeAnalysisId;

    @Column(name = "match_score", nullable = false)
    private Integer matchScore;

    @Convert(converter = StringListConverter.class)
    @Column(name = "matched_skills_json", columnDefinition = "TEXT", nullable = false)
    private List<String> matchedSkills;

    @Convert(converter = StringListConverter.class)
    @Column(name = "missing_skills_json", columnDefinition = "TEXT", nullable = false)
    private List<String> missingSkills;

    @Column(name = "match_explanation", columnDefinition = "TEXT", nullable = false)
    private String matchExplanation;

    @Column(name = "match_source", nullable = false, length = 40)
    private String matchSource;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @PrePersist
    @PreUpdate
    protected void onSave() {
        this.updatedAt = Instant.now();
    }
}
