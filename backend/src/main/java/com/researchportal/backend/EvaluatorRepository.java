package com.researchportal.backend;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface EvaluatorRepository extends JpaRepository<Evaluator, Long> {

    boolean existsByEmail(String email);

    Optional<Evaluator> findByEmailIgnoreCase(String email);
}
