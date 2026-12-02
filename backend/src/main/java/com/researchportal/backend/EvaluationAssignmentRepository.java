package com.researchportal.backend;

import org.springframework.data.jpa.repository.JpaRepository;


public interface EvaluationAssignmentRepository
        extends JpaRepository<EvaluationAssignment, Long> {

    boolean existsByPosterIdAndEvaluatorId(Long posterId, Long evaluatorId);

    java.util.List<EvaluationAssignment> findByStatus(String status);

    java.util.List<EvaluationAssignment> findByEvaluatorId(Long evaluatorId);

    java.util.List<EvaluationAssignment> findByEvaluatorIdAndStatus(Long evaluatorId, String status);
}