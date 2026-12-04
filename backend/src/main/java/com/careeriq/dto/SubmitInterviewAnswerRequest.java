package com.careeriq.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SubmitInterviewAnswerRequest {

    @NotNull(message = "Question ID is required")
    private UUID questionId;

    @NotBlank(message = "Answer text is required")
    @Size(min = 10, max = 8000, message = "Answer must be between 10 and 8000 characters")
    private String answerText;

    @Min(value = 0, message = "Practice duration cannot be negative")
    @Max(value = 7200, message = "Practice duration cannot exceed 7200 seconds")
    private Integer practiceDurationSeconds;

    private Boolean useAi;
}
