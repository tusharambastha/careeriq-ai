package com.careeriq.service;

import com.careeriq.entity.Role;
import com.careeriq.entity.User;
import io.jsonwebtoken.Claims;
import org.junit.jupiter.api.Test;

import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class JwtServiceTest {

    private static final String TEST_SECRET = "careeriq-test-jwt-secret-key-at-least-32-bytes";
    private static final long EXPIRATION_MS = 86_400_000L;

    @Test
    void generateTokenIncludesExpectedClaimsAnd24HourExpiry() {
        JwtService jwtService = new JwtService(TEST_SECRET, EXPIRATION_MS);
        UUID userId = UUID.randomUUID();
        User user = User.builder()
                .id(userId)
                .fullName("Tushar Ambastha")
                .email("tushar@example.com")
                .password("hashed")
                .role(Role.CANDIDATE)
                .build();

        String token = jwtService.generateToken(user);
        Claims claims = jwtService.parseClaims(token);

        assertThat(token).isNotBlank();
        assertThat(claims.getSubject()).isEqualTo(userId.toString());
        assertThat(claims.get("email", String.class)).isEqualTo("tushar@example.com");
        assertThat(claims.get("role", String.class)).isEqualTo("CANDIDATE");
        long ttl = claims.getExpiration().getTime() - claims.getIssuedAt().getTime();
        assertThat(ttl).isEqualTo(EXPIRATION_MS);
    }

    @Test
    void constructorRejectsMissingOrShortSecret() {
        assertThatThrownBy(() -> new JwtService("", EXPIRATION_MS))
                .isInstanceOf(IllegalStateException.class);
        assertThatThrownBy(() -> new JwtService("${JWT_SECRET}", EXPIRATION_MS))
                .isInstanceOf(IllegalStateException.class);
        assertThatThrownBy(() -> new JwtService("too-short", EXPIRATION_MS))
                .isInstanceOf(IllegalStateException.class);
    }
}
