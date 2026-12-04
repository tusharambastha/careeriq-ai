package com.careeriq.repository;

import com.careeriq.entity.RoadmapMilestone;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface RoadmapMilestoneRepository extends JpaRepository<RoadmapMilestone, UUID> {

    List<RoadmapMilestone> findByRoadmapIdOrderByPhaseOrderAsc(UUID roadmapId);

    Optional<RoadmapMilestone> findByIdAndRoadmapUserId(UUID milestoneId, UUID userId);
}
