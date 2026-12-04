package com.careeriq.controller;

import com.careeriq.config.CorsConfig;
import com.careeriq.config.SecurityConfig;
import com.careeriq.dto.LoginRequest;
import com.careeriq.dto.LoginResponse;
import com.careeriq.dto.RegistrationRequest;
import com.careeriq.dto.UserResponse;
import com.careeriq.entity.Role;
import com.careeriq.exception.DuplicateEmailException;
import com.careeriq.exception.GlobalExceptionHandler;
import com.careeriq.exception.InvalidCredentialsException;
import com.careeriq.security.JwtAuthenticationFilter;
import com.careeriq.service.JwtService;
import com.careeriq.service.UserService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.UUID;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = AuthController.class)
@Import({SecurityConfig.class, JwtAuthenticationFilter.class, GlobalExceptionHandler.class, CorsConfig.class})
class AuthControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private UserService userService;

    @MockitoBean
    private JwtService jwtService;

    @Test
    void registerValidUserReturnsCreatedWithoutPassword() throws Exception {
        UUID userId = UUID.fromString("11111111-1111-1111-1111-111111111111");
        when(userService.register(any(RegistrationRequest.class))).thenReturn(
                UserResponse.builder()
                        .id(userId)
                        .fullName("Tushar Ambastha")
                        .email("tushar@example.com")
                        .role(Role.CANDIDATE)
                        .message("Registration successful")
                        .build()
        );

        String body = """
                {
                  "fullName": "Tushar Ambastha",
                  "email": "tushar@example.com",
                  "password": "SecurePass123",
                  "role": "CANDIDATE"
                }
                """;

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(userId.toString()))
                .andExpect(jsonPath("$.fullName").value("Tushar Ambastha"))
                .andExpect(jsonPath("$.email").value("tushar@example.com"))
                .andExpect(jsonPath("$.role").value("CANDIDATE"))
                .andExpect(jsonPath("$.message").value("Registration successful"))
                .andExpect(jsonPath("$.password").doesNotExist());
    }

    @Test
    void registerDuplicateEmailReturnsConflict() throws Exception {
        when(userService.register(any(RegistrationRequest.class)))
                .thenThrow(new DuplicateEmailException("Email is already registered: tushar@example.com"));

        String body = """
                {
                  "fullName": "Tushar Ambastha",
                  "email": "tushar@example.com",
                  "password": "SecurePass123",
                  "role": "CANDIDATE"
                }
                """;

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.status").value(409))
                .andExpect(jsonPath("$.message").value("Email is already registered: tushar@example.com"));
    }

    @Test
    void registerBlankNameAndInvalidEmailAndShortPasswordReturnsBadRequest() throws Exception {
        String body = """
                {
                  "fullName": "   ",
                  "email": "invalid-email",
                  "password": "short",
                  "role": "CANDIDATE"
                }
                """;

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.message").value("Validation failed"))
                .andExpect(jsonPath("$.fieldErrors.fullName").exists())
                .andExpect(jsonPath("$.fieldErrors.email").exists())
                .andExpect(jsonPath("$.fieldErrors.password").exists());
    }

    @Test
    void registerInvalidRoleReturnsBadRequest() throws Exception {
        String body = """
                {
                  "fullName": "Tushar Ambastha",
                  "email": "tushar@example.com",
                  "password": "SecurePass123",
                  "role": "ADMIN"
                }
                """;

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.message").exists());
    }

    @Test
    void loginValidCredentialsReturnsOkWithJwtAndNoPassword() throws Exception {
        UUID userId = UUID.fromString("11111111-1111-1111-1111-111111111111");
        when(userService.login(any(LoginRequest.class))).thenReturn(
                LoginResponse.builder()
                        .token("header.payload.signature")
                        .tokenType("Bearer")
                        .id(userId)
                        .fullName("Tushar Ambastha")
                        .email("tushar@example.com")
                        .role(Role.CANDIDATE)
                        .build()
        );

        String body = """
                {
                  "email": "tushar@example.com",
                  "password": "SecurePass123"
                }
                """;

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").value("header.payload.signature"))
                .andExpect(jsonPath("$.tokenType").value("Bearer"))
                .andExpect(jsonPath("$.id").value(userId.toString()))
                .andExpect(jsonPath("$.fullName").value("Tushar Ambastha"))
                .andExpect(jsonPath("$.email").value("tushar@example.com"))
                .andExpect(jsonPath("$.role").value("CANDIDATE"))
                .andExpect(jsonPath("$.password").doesNotExist());
    }

    @Test
    void loginInvalidCredentialsReturnsUnauthorized() throws Exception {
        when(userService.login(any(LoginRequest.class)))
                .thenThrow(new InvalidCredentialsException("Invalid email or password"));

        String body = """
                {
                  "email": "tushar@example.com",
                  "password": "WrongPassword"
                }
                """;

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401))
                .andExpect(jsonPath("$.error").value("Unauthorized"))
                .andExpect(jsonPath("$.message").value("Invalid email or password"));
    }

    @Test
    void loginInvalidRequestReturnsBadRequest() throws Exception {
        String body = """
                {
                  "email": "not-an-email",
                  "password": ""
                }
                """;

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.message").value("Validation failed"))
                .andExpect(jsonPath("$.fieldErrors.email").exists())
                .andExpect(jsonPath("$.fieldErrors.password").exists());
    }

    @Test
    void wrongMethodOrUnknownRouteDoesNotReturn500() throws Exception {
        mockMvc.perform(get("/api/auth/login"))
                .andExpect(status().isMethodNotAllowed())
                .andExpect(jsonPath("$.status").value(405));

        mockMvc.perform(post("/api/auth/does-not-exist"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404));
    }
}
