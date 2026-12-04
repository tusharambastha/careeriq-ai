package com.careeriq.service;

import com.careeriq.dto.HealthResponse;
import org.springframework.stereotype.Service;

@Service
public class HealthService {

    public HealthResponse getHealthStatus() {
        return HealthResponse.builder()
                .status("UP")
                .message("CareerIQ backend is running")
                .build();
    }
}
