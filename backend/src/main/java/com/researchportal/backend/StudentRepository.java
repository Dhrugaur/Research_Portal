package com.researchportal.backend;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface StudentRepository extends JpaRepository<Student, Long> {

    boolean existsByEmail(String email);

    boolean existsByStudentNumber(String studentNumber);

    Optional<Student> findByEmailIgnoreCase(String email);
}
