
package com.careeriq.service;

import com.careeriq.entity.Role;
import com.careeriq.entity.User;
import com.careeriq.exception.InvalidCredentialsException;
import com.careeriq.repository.UserRepository;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import java.util.Locale;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class GuestUserService {

    public static final String GUEST_HEADER = "X-Guest-Id";
    private static final String DEFAULT_GUEST_KEY = "default";
    private static final String GUEST_EMAIL_DOMAIN = "@careeriq.guest";
    private static final String GUEST_PASSWORD_PLACEHOLDER = "GUEST_NO_LOGIN_WORKSPACE";

    private final UserRepository userRepository;

    /**
     * Resolves an authenticated user's UUID from the JWT principal when present,
     * or transparently provisions/returns a persistent guest candidate workspace
     * keyed by the optional X-Guest-Id header so candidate flows work without login.
     */
    @Transactional
    public UUID resolveUserId(Authentication authentication) {
        if (authentication != null
                && authentication.getName() != null
                && !authentication.getName().isBlank()
                && !"anonymousUser".equalsIgnoreCase(authentication.getName())) {
            try {
                return UUID.fromString(authentication.getName());
            } catch (IllegalArgumentException ex) {
                throw new InvalidCredentialsException("Invalid authentication principal.");
            }
        }

        String guestKey = sanitizeGuestKey(extractGuestHeader());
        String guestEmail = "guest-" + guestKey + GUEST_EMAIL_DOMAIN;

        return userRepository.findByEmailIgnoreCase(guestEmail)
                .map(User::getId)
                .orElseGet(() -> createGuestWorkspace(guestEmail, guestKey));
    }

    private UUID createGuestWorkspace(String guestEmail, String guestKey) {
        User guestUser = User.builder()
                .fullName("Candidate Workspace")
                .email(guestEmail)
                .password(GUEST_PASSWORD_PLACEHOLDER + ":" + guestKey)
                .role(Role.CANDIDATE)
                .build();

        try {
            return userRepository.saveAndFlush(guestUser).getId();
        } catch (DataIntegrityViolationException ex) {
            return userRepository.findByEmailIgnoreCase(guestEmail)
                    .map(User::getId)
                    .orElseThrow(() -> ex);
        }
    }

    private String extractGuestHeader() {
        if (RequestContextHolder.getRequestAttributes() instanceof ServletRequestAttributes attrs) {
            HttpServletRequest request = attrs.getRequest();
            if (request != null) {
                return request.getHeader(GUEST_HEADER);
            }
        }
        return null;
    }

    String sanitizeGuestKey(String rawHeader) {
        if (rawHeader == null || rawHeader.isBlank()) {
            return DEFAULT_GUEST_KEY;
        }
        String cleaned = rawHeader.trim()
                .toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9_-]", "");
        if (cleaned.isBlank()) {
            return DEFAULT_GUEST_KEY;
        }
        return cleaned.length() > 64 ? cleaned.substring(0, 64) : cleaned;
    }
}





