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
@Table(name = "jobs")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class JobPosting {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false, length = 150)
    private String title;

    @Column(nullable = false, length = 120)
    private String company;

    @Column(nullable = false, length = 120)
    private String location;

    @Column(name = "remote_type", nullable = false, length = 60)
    private String remoteType;

    @Column(name = "salary_range", nullable = false, length = 80)
    private String salaryRange;

    @Column(name = "experience_level", nullable = false, length = 80)
    private String experienceLevel;

    @Column(name = "employment_type", length = 60)
    private String employmentType;

    @Column(name = "posted_date", length = 60)
    private String postedDate;

    @Column(columnDefinition = "TEXT", nullable = false)
    private String description;

    @Convert(converter = StringListConverter.class)
    @Column(name = "required_skills_json", columnDefinition = "TEXT", nullable = false)
    private List<String> requiredSkills;

    @Convert(converter = StringListConverter.class)
    @Column(name = "responsibilities_json", columnDefinition = "TEXT", nullable = false)
    private List<String> responsibilities;

    @Convert(converter = StringListConverter.class)
    @Column(name = "requirements_json", columnDefinition = "TEXT", nullable = false)
    private List<String> requirements;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "created_by_user_id")
    private User createdBy;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = Instant.now();
    }
}
