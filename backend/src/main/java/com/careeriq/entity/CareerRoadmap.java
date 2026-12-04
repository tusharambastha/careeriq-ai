package com.careeriq.entity;

import com.careeriq.dto.RoadmapSkillGapDto;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Convert;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OneToOne;
import jakarta.persistence.OrderBy;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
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
@Table(name = "career_roadmaps")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CareerRoadmap {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Column(name = "current_role_title", nullable = false, length = 150)
    private String currentRole;

    @Column(name = "target_role_title", nullable = false, length = 150)
    private String targetRole;

    @Column(name = "current_salary_median", length = 60)
    private String currentSalaryMedian;

    @Column(name = "target_salary_median", length = 60)
    private String targetSalaryMedian;

    @Column(name = "estimated_time_to_achieve", nullable = false, length = 80)
    private String estimatedTimeToAchieve;

    @Column(name = "based_on_resume_file", length = 255)
    private String basedOnResumeFileName;

    @Convert(converter = SkillGapListConverter.class)
    @Column(name = "skill_gaps_json", columnDefinition = "TEXT", nullable = false)
    @Builder.Default
    private List<RoadmapSkillGapDto> skillGaps = new ArrayList<>();

    @OneToMany(mappedBy = "roadmap", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("phaseOrder ASC")
    @Builder.Default
    private List<RoadmapMilestone> milestones = new ArrayList<>();

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @PrePersist
    protected void onCreate() {
        Instant now = Instant.now();
        this.createdAt = now;
        this.updatedAt = now;
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = Instant.now();
    }
}
