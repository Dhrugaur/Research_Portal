package com.researchportal.backend;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(
        name = "evaluation_assignments",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_assignment_poster_evaluator",
                        columnNames = {"poster_id", "evaluator_id"}
                )
        }
)
public class EvaluationAssignment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "poster_id", nullable = false)
    private Poster poster;

    @ManyToOne(optional = false)
    @JoinColumn(name = "evaluator_id", nullable = false)
    private Evaluator evaluator;

    @Column(nullable = false)
    private LocalDateTime assignedAt = LocalDateTime.now();

    @Column(nullable = false)
    private String status = "PENDING";

    public EvaluationAssignment() {
    }

    public Long getId() {
        return id;
    }

    public Poster getPoster() {
        return poster;
    }

    public void setPoster(Poster poster) {
        this.poster = poster;
    }

    public Evaluator getEvaluator() {
        return evaluator;
    }

    public void setEvaluator(Evaluator evaluator) {
        this.evaluator = evaluator;
    }

    public LocalDateTime getAssignedAt() {
        return assignedAt;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }
}