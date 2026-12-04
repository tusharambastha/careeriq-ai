package com.careeriq.entity;

import com.careeriq.dto.RoadmapSkillGapDto;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.json.JsonMapper;

import java.util.Collections;
import java.util.List;

@Converter
public class SkillGapListConverter implements AttributeConverter<List<RoadmapSkillGapDto>, String> {

    private static final JsonMapper MAPPER = JsonMapper.builder().build();
    private static final TypeReference<List<RoadmapSkillGapDto>> LIST_TYPE = new TypeReference<>() {};

    @Override
    public String convertToDatabaseColumn(List<RoadmapSkillGapDto> attribute) {
        if (attribute == null || attribute.isEmpty()) {
            return "[]";
        }
        return MAPPER.writeValueAsString(attribute);
    }

    @Override
    public List<RoadmapSkillGapDto> convertToEntityAttribute(String dbData) {
        if (dbData == null || dbData.isBlank()) {
            return Collections.emptyList();
        }
        return MAPPER.readValue(dbData, LIST_TYPE);
    }
}
