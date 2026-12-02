package com.researchportal.backend;

import org.springframework.data.jpa.repository.JpaRepository;

public interface EvaluationScoreRepository
        extends JpaRepository<EvaluationScore, Long> {

    boolean existsByAssignmentIdAndCriterionId(
            Long assignmentId, Long criterionId);

    java.util.List<EvaluationScore> findByAssignmentId(Long assignmentId);
}