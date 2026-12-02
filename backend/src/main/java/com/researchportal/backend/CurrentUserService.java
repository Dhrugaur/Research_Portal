package com.researchportal.backend;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.UUID;

@Service
public class CurrentUserService {

    private final UserProfileRepository userProfileRepository;
    private final UserIdentityService userIdentityService;

    public CurrentUserService(
            UserProfileRepository userProfileRepository,
            UserIdentityService userIdentityService) {
        this.userProfileRepository = userProfileRepository;
        this.userIdentityService = userIdentityService;
    }

    public UUID getCurrentSupabaseUserId() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth instanceof JwtAuthenticationToken jwtAuth) {
            Jwt jwt = jwtAuth.getToken();
            try {
                return UUID.fromString(jwt.getSubject());
            } catch (IllegalArgumentException ex) {
                throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid user subject in token");
            }
        }
        throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required");
    }

    public UserProfile getCurrentProfile() {
        UUID userId = getCurrentSupabaseUserId();
        return userProfileRepository.findById(userId)
                .or(() -> {
                    Authentication auth = SecurityContextHolder.getContext().getAuthentication();
                    if (auth instanceof JwtAuthenticationToken jwtAuth) {
                        return userIdentityService.resolveOrProvisionProfile(jwtAuth.getToken());
                    }
                    return java.util.Optional.empty();
                })
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.FORBIDDEN,
                        "No user profile is registered for this account. Please contact an administrator."
                ));
    }

    public boolean isAdmin() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null) {
            return false;
        }
        return auth.getAuthorities().stream()
                .anyMatch(a -> "ROLE_ADMIN".equals(a.getAuthority()));
    }

    public Evaluator requireCurrentEvaluator() {
        UserProfile profile = getCurrentProfile();
        if (!"EVALUATOR".equalsIgnoreCase(profile.getRole()) || profile.getEvaluator() == null) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "No evaluator profile is linked to this account. Please contact an administrator."
            );
        }
        return profile.getEvaluator();
    }
}
