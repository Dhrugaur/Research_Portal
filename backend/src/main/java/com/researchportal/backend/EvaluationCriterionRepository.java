package com.researchportal.backend;

import org.springframework.data.jpa.repository.JpaRepository;

public interface EvaluationCriterionRepository
        extends JpaRepository<EvaluationCriterion, Long> {

    boolean existsByName(String name);
}