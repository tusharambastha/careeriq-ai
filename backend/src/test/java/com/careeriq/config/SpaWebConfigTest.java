package com.careeriq.config;

import com.careeriq.controller.HealthController;
import com.careeriq.exception.GlobalExceptionHandler;
import com.careeriq.security.JwtAuthenticationFilter;
import com.careeriq.service.HealthService;
import com.careeriq.service.JwtService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.forwardedUrl;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = HealthController.class)
@Import({
        HealthService.class,
        SecurityConfig.class,
        JwtAuthenticationFilter.class,
        CorsConfig.class,
        SpaWebConfig.class,
        GlobalExceptionHandler.class
})
class SpaWebConfigTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private JwtService jwtService;

    @Test
    void rootAndSpaRoutesServeIndexHtmlWithoutAuthentication() throws Exception {
        mockMvc.perform(get("/"))
                .andExpect(status().isOk())
                .andExpect(forwardedUrl("index.html"));

        mockMvc.perform(get("/index.html"))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString("<div id=\"root\"")));

        mockMvc.perform(get("/dashboard"))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString("<div id=\"root\"")));

        mockMvc.perform(get("/resume-analyzer"))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString("<div id=\"root\"")));
    }

    @Test
    void apiHealthReturnsJsonNotSpaHtml() throws Exception {
        mockMvc.perform(get("/api/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("UP"));
    }

    @Test
    void unknownApiEndpointReturnsJsonUnauthorizedWhenAnonymous() throws Exception {
        mockMvc.perform(get("/api/nonexistent"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401));
    }

    @Test
    @WithMockUser(username = "00000000-0000-0000-0000-000000000001")
    void unknownApiEndpointReturnsJsonNotFoundWhenAuthenticated() throws Exception {
        mockMvc.perform(get("/api/nonexistent"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404));
    }

    @Test
    void missingAssetExtensionReturnsNotFoundInsteadOfIndexHtml() throws Exception {
        mockMvc.perform(get("/assets/missing-bundle.js"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404));
    }
}
