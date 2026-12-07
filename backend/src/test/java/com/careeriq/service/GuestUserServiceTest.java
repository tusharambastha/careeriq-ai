package com.careeriq.service;

import com.careeriq.entity.Role;
import com.careeriq.entity.User;
import com.careeriq.exception.InvalidCredentialsException;
import com.careeriq.repository.UserRepository;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.AuthorityUtils;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class GuestUserServiceTest {

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private GuestUserService guestUserService;

    @AfterEach
    void clearRequestContext() {
        RequestContextHolder.resetRequestAttributes();
    }

    @Test
    void returnsAuthenticatedUserIdWhenJwtPrincipalPresent() {
        UUID userId = UUID.randomUUID();
        UsernamePasswordAuthenticationToken auth = new UsernamePasswordAuthenticationToken(userId.toString(), null);

        UUID resolved = guestUserService.resolveUserId(auth);

        assertThat(resolved).isEqualTo(userId);
        verify(userRepository, never()).findByEmailIgnoreCase(any());
    }

    @Test
    void rejectsMalformedNonAnonymousPrincipal() {
        UsernamePasswordAuthenticationToken auth = new UsernamePasswordAuthenticationToken("not-a-uuid", null);

        assertThatThrownBy(() -> guestUserService.resolveUserId(auth))
                .isInstanceOf(InvalidCredentialsException.class);
    }

    @Test
    void createsGuestCandidateWorkspaceUsingSanitizedHeader() {
        MockHttpServletRequest request = new MockHttpServletRequest();
        request.addHeader(GuestUserService.GUEST_HEADER, "Browser_Session#123!");
        RequestContextHolder.setRequestAttributes(new ServletRequestAttributes(request));

        UUID guestId = UUID.randomUUID();
        when(userRepository.findByEmailIgnoreCase("guest-browser_session123@careeriq.guest"))
                .thenReturn(Optional.empty());
        when(userRepository.saveAndFlush(any(User.class))).thenAnswer(invocation -> {
            User saved = invocation.getArgument(0);
            saved.setId(guestId);
            return saved;
        });

        AnonymousAuthenticationToken anon = new AnonymousAuthenticationToken(
                "key", "anonymousUser", AuthorityUtils.createAuthorityList("ROLE_ANONYMOUS"));

        UUID resolved = guestUserService.resolveUserId(anon);

        assertThat(resolved).isEqualTo(guestId);

        ArgumentCaptor<User> captor = ArgumentCaptor.forClass(User.class);
        verify(userRepository).saveAndFlush(captor.capture());
        assertThat(captor.getValue().getEmail()).isEqualTo("guest-browser_session123@careeriq.guest");
        assertThat(captor.getValue().getRole()).isEqualTo(Role.CANDIDATE);
    }

    @Test
    void reusesExistingDefaultGuestWorkspaceWhenHeaderMissing() {
        UUID existingId = UUID.randomUUID();
        User existing = User.builder()
                .id(existingId)
                .fullName("Candidate Workspace")
                .email("guest-default@careeriq.guest")
                .password("GUEST")
                .role(Role.CANDIDATE)
                .build();

        when(userRepository.findByEmailIgnoreCase("guest-default@careeriq.guest"))
                .thenReturn(Optional.of(existing));

        UUID resolved = guestUserService.resolveUserId(null);

        assertThat(resolved).isEqualTo(existingId);
        verify(userRepository, never()).saveAndFlush(any());
    }
}





