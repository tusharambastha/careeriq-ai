package com.careeriq.repository;

import com.careeriq.entity.JobMatchResult;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface JobMatchResultRepository extends JpaRepository<JobMatchResult, UUID> {

    List<JobMatchResult> findByUserId(UUID userId);

    Optional<JobMatchResult> findByUserIdAndJobId(UUID userId, UUID jobId);
}
