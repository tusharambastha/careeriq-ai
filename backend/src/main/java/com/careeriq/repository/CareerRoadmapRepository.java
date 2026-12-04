package com.careeriq.repository;

import com.careeriq.entity.CareerRoadmap;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface CareerRoadmapRepository extends JpaRepository<CareerRoadmap, UUID> {

    Optional<CareerRoadmap> findByUserId(UUID userId);
}
