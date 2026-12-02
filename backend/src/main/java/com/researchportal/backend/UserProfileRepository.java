package com.researchportal.backend;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface UserProfileRepository extends JpaRepository<UserProfile, UUID> {

    Optional<UserProfile> findByEvaluatorId(Long evaluatorId);

    Optional<UserProfile> findByStudentId(Long studentId);
}

