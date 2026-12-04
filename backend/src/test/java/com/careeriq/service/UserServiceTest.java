package com.careeriq.service;

import com.careeriq.dto.LoginRequest;
import com.careeriq.dto.LoginResponse;
import com.careeriq.dto.RegistrationRequest;
import com.careeriq.dto.UserResponse;
import com.careeriq.entity.Role;
import com.careeriq.entity.User;
import com.careeriq.exception.DuplicateEmailException;
import com.careeriq.exception.InvalidCredentialsException;
import com.careeriq.repository.UserRepository;
import io.jsonwebtoken.Claims;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class UserServiceTest {

    private static final String TEST_SECRET = "careeriq-test-jwt-secret-key-at-least-32-bytes";

    @Mock
    private UserRepository userRepository;

    private PasswordEncoder passwordEncoder;
    private JwtService jwtService;
    private UserService userService;

    @BeforeEach
    void setUp() {
        passwordEncoder = new BCryptPasswordEncoder();
        jwtService = new JwtService(TEST_SECRET, 86_400_000L);
        userService = new UserService(userRepository, passwordEncoder, jwtService);
    }

    @Test
    void registerHashesPasswordWithBcryptAndSavesUser() {
        RegistrationRequest request = RegistrationRequest.builder()
                .fullName("  Tushar Ambastha  ")
                .email("  Tushar@Example.com ")
                .password("SecurePass123")
                .role(Role.CANDIDATE)
                .build();

        UUID generatedId = UUID.randomUUID();
        when(userRepository.existsByEmailIgnoreCase("tushar@example.com")).thenReturn(false);
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> {
            User u = invocation.getArgument(0);
            u.setId(generatedId);
            return u;
        });

        UserResponse response = userService.register(request);

        ArgumentCaptor<User> userCaptor = ArgumentCaptor.forClass(User.class);
        verify(userRepository).save(userCaptor.capture());
        User savedUser = userCaptor.getValue();

        assertThat(savedUser.getFullName()).isEqualTo("Tushar Ambastha");
        assertThat(savedUser.getEmail()).isEqualTo("tushar@example.com");
        assertThat(savedUser.getRole()).isEqualTo(Role.CANDIDATE);
        assertThat(savedUser.getPassword()).isNotEqualTo("SecurePass123");
        assertThat(savedUser.getPassword()).startsWith("$2");
        assertThat(passwordEncoder.matches("SecurePass123", savedUser.getPassword())).isTrue();

        assertThat(response.getId()).isEqualTo(generatedId);
        assertThat(response.getFullName()).isEqualTo("Tushar Ambastha");
        assertThat(response.getEmail()).isEqualTo("tushar@example.com");
        assertThat(response.getRole()).isEqualTo(Role.CANDIDATE);
        assertThat(response.getMessage()).isEqualTo("Registration successful");
    }

    @Test
    void registerRejectsDuplicateEmail() {
        RegistrationRequest request = RegistrationRequest.builder()
                .fullName("Tushar Ambastha")
                .email("tushar@example.com")
                .password("SecurePass123")
                .role(Role.RECRUITER)
                .build();

        when(userRepository.existsByEmailIgnoreCase("tushar@example.com")).thenReturn(true);

        assertThatThrownBy(() -> userService.register(request))
                .isInstanceOf(DuplicateEmailException.class)
                .hasMessageContaining("tushar@example.com");

        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    void loginSuccessVerifiesBcryptPasswordAndReturnsJwtToken() {
        UUID userId = UUID.randomUUID();
        User storedUser = User.builder()
                .id(userId)
                .fullName("Tushar Ambastha")
                .email("tushar@example.com")
                .password(passwordEncoder.encode("SecurePass123"))
                .role(Role.CANDIDATE)
                .build();

        when(userRepository.findByEmailIgnoreCase("tushar@example.com"))
                .thenReturn(Optional.of(storedUser));

        LoginRequest request = LoginRequest.builder()
                .email("  Tushar@Example.com ")
                .password("SecurePass123")
                .build();

        LoginResponse response = userService.login(request);

        assertThat(response.getToken()).isNotBlank();
        assertThat(response.getTokenType()).isEqualTo("Bearer");
        assertThat(response.getId()).isEqualTo(userId);
        assertThat(response.getFullName()).isEqualTo("Tushar Ambastha");
        assertThat(response.getEmail()).isEqualTo("tushar@example.com");
        assertThat(response.getRole()).isEqualTo(Role.CANDIDATE);

        Claims claims = jwtService.parseClaims(response.getToken());
        assertThat(claims.getSubject()).isEqualTo(userId.toString());
        assertThat(claims.get("email", String.class)).isEqualTo("tushar@example.com");
        assertThat(claims.get("role", String.class)).isEqualTo("CANDIDATE");
    }

    @Test
    void loginUnknownEmailThrowsInvalidCredentialsException() {
        when(userRepository.findByEmailIgnoreCase("unknown@example.com"))
                .thenReturn(Optional.empty());

        LoginRequest request = LoginRequest.builder()
                .email("unknown@example.com")
                .password("SecurePass123")
                .build();

        assertThatThrownBy(() -> userService.login(request))
                .isInstanceOf(InvalidCredentialsException.class)
                .hasMessage("Invalid email or password");
    }

    @Test
    void loginWrongPasswordThrowsInvalidCredentialsException() {
        User storedUser = User.builder()
                .id(UUID.randomUUID())
                .fullName("Tushar Ambastha")
                .email("tushar@example.com")
                .password(passwordEncoder.encode("SecurePass123"))
                .role(Role.CANDIDATE)
                .build();

        when(userRepository.findByEmailIgnoreCase("tushar@example.com"))
                .thenReturn(Optional.of(storedUser));

        LoginRequest request = LoginRequest.builder()
                .email("tushar@example.com")
                .password("WrongPassword")
                .build();

        assertThatThrownBy(() -> userService.login(request))
                .isInstanceOf(InvalidCredentialsException.class)
                .hasMessage("Invalid email or password");
    }
}
