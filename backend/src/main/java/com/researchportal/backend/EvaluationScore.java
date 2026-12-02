package com.researchportal.backend;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(
        name = "evaluation_scores",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_score_assignment_criterion",
                        columnNames = {"assignment_id", "criterion_id"}
                )
        }
)
public class EvaluationScore {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "assignment_id", nullable = false)
    private EvaluationAssignment assignment;

    @ManyToOne(optional = false)
    @JoinColumn(name = "criterion_id", nullable = false)
    private EvaluationCriterion criterion;

    @Column(nullable = false, precision = 5, scale = 2)
    private BigDecimal marksAwarded;

    @Column(length = 1000)
    private String comments;

    public EvaluationScore() {
    }

    public Long getId() {
        return id;
    }

    public EvaluationAssignment getAssignment() {
        return assignment;
    }

    public void setAssignment(EvaluationAssignment assignment) {
        this.assignment = assignment;
    }

    public EvaluationCriterion getCriterion() {
        return criterion;
    }

    public void setCriterion(EvaluationCriterion criterion) {
        this.criterion = criterion;
    }

    public BigDecimal getMarksAwarded() {
        return marksAwarded;
    }

    public void setMarksAwarded(BigDecimal marksAwarded) {
        this.marksAwarded = marksAwarded;
    }

    public String getComments() {
        return comments;
    }

    public void setComments(String comments) {
        this.comments = comments;
    }
}