package com.careeriq.repository;

import com.careeriq.entity.ResumeAnalysis;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface ResumeAnalysisRepository extends JpaRepository<ResumeAnalysis, UUID> {

    List<ResumeAnalysis> findTop10ByUserIdOrderByCreatedAtDesc(UUID userId);
}
