package com.careeriq.repository;

import com.careeriq.entity.RoadmapTask;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface RoadmapTaskRepository extends JpaRepository<RoadmapTask, UUID> {

    List<RoadmapTask> findByMilestoneIdOrderByTaskOrderAsc(UUID milestoneId);

    List<RoadmapTask> findByMilestoneRoadmapIdOrderByTaskOrderAsc(UUID roadmapId);

    Optional<RoadmapTask> findByIdAndMilestoneRoadmapUserId(UUID taskId, UUID userId);
}
