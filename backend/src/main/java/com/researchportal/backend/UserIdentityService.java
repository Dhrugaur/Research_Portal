package com.researchportal.backend;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@Service
public class UserIdentityService {

    private static final Logger log = LoggerFactory.getLogger(UserIdentityService.class);

    private final UserProfileRepository userProfileRepository;
    private final EvaluatorRepository evaluatorRepository;
    private final StudentRepository studentRepository;

    public UserIdentityService(
            UserProfileRepository userProfileRepository,
            EvaluatorRepository evaluatorRepository,
            StudentRepository studentRepository) {
        this.userProfileRepository = userProfileRepository;
        this.evaluatorRepository = evaluatorRepository;
        this.studentRepository = studentRepository;
    }

    /**
     * Resolves the user profile and server-controlled role strictly from verified JWT claims
     * (subject sub, email, and trusted app_metadata) mapped against server-controlled databases.
     * Never trusts user_metadata.role or client-supplied IDs.
     */
    @Transactional
    public Optional<UserProfile> resolveOrProvisionProfile(Jwt jwt) {
        if (jwt == null) {
            return Optional.empty();
        }

        String sub = jwt.getSubject();
        if (sub == null || sub.isBlank()) {
            return Optional.empty();
        }

        UUID userId;
        try {
            userId = UUID.fromString(sub);
        } catch (IllegalArgumentException ex) {
            log.warn("Invalid UUID subject in verified JWT: {}", sub);
            return Optional.empty();
        }

        // 1. Check existing user_profiles
        Optional<UserProfile> existing = userProfileRepository.findById(userId);
        if (existing.isPresent()) {
            return existing;
        }

        // 2. Check if user is an ADMIN via server-controlled app_metadata
        // (app_metadata cannot be modified by end users in Supabase)
        Map<String, Object> appMetadata = jwt.getClaim("app_metadata");
        if (appMetadata != null) {
            Object roleObj = appMetadata.get("role");
            if ("admin".equalsIgnoreCase(String.valueOf(roleObj))
                    || Boolean.TRUE.equals(appMetadata.get("is_admin"))) {
                UserProfile adminProfile = new UserProfile();
                adminProfile.setSupabaseUserId(userId);
                adminProfile.setRole("ADMIN");
                log.info("Provisioned ADMIN user profile for Supabase user {}", userId);
                return Optional.of(userProfileRepository.save(adminProfile));
            }
        }

        // 3. Resolve using verified email claim against server-side registries
        String email = jwt.getClaimAsString("email");
        if (email != null && !email.isBlank()) {
            String trimmedEmail = email.trim();

            // Match against Evaluator registry
            Optional<Evaluator> evaluatorOpt = evaluatorRepository.findByEmailIgnoreCase(trimmedEmail);
            if (evaluatorOpt.isPresent()) {
                Evaluator evaluator = evaluatorOpt.get();
                // If previously linked to another UUID, re-link to the new UUID
                userProfileRepository.findByEvaluatorId(evaluator.getId())
                        .ifPresent(oldProfile -> {
                            if (!oldProfile.getSupabaseUserId().equals(userId)) {
                                log.info("Re-linking evaluator {} from old sub {} to new sub {}",
                                        evaluator.getId(), oldProfile.getSupabaseUserId(), userId);
                                userProfileRepository.delete(oldProfile);
                                userProfileRepository.flush();
                            }
                        });

                UserProfile evalProfile = new UserProfile();
                evalProfile.setSupabaseUserId(userId);
                evalProfile.setRole("EVALUATOR");
                evalProfile.setEvaluator(evaluator);
                try {
                    UserProfile saved = userProfileRepository.save(evalProfile);
                    log.info("Linked evaluator {} ({}) to Supabase user {}",
                            evaluator.getId(), trimmedEmail, userId);
                    return Optional.of(saved);
                } catch (Exception ex) {
                    log.warn("Concurrent profile creation detected for user {}: {}", userId, ex.getMessage());
                    return userProfileRepository.findById(userId);
                }
            }

            // Match against Student registry
            Optional<Student> studentOpt = studentRepository.findByEmailIgnoreCase(trimmedEmail);
            if (studentOpt.isPresent()) {
                Student student = studentOpt.get();
                userProfileRepository.findByStudentId(student.getId())
                        .ifPresent(oldProfile -> {
                            if (!oldProfile.getSupabaseUserId().equals(userId)) {
                                log.info("Re-linking student {} from old sub {} to new sub {}",
                                        student.getId(), oldProfile.getSupabaseUserId(), userId);
                                userProfileRepository.delete(oldProfile);
                                userProfileRepository.flush();
                            }
                        });

                UserProfile studentProfile = new UserProfile();
                studentProfile.setSupabaseUserId(userId);
                studentProfile.setRole("STUDENT");
                studentProfile.setStudent(student);
                try {
                    UserProfile saved = userProfileRepository.save(studentProfile);
                    log.info("Linked student {} ({}) to Supabase user {}",
                            student.getId(), trimmedEmail, userId);
                    return Optional.of(saved);
                } catch (Exception ex) {
                    log.warn("Concurrent profile creation detected for user {}: {}", userId, ex.getMessage());
                    return userProfileRepository.findById(userId);
                }
            }
        }

        log.warn("Supabase user {} (email={}) has no matching evaluator or student record in database",
                userId, email);
        return Optional.empty();
    }
}
