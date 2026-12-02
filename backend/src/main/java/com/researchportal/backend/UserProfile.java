package com.researchportal.backend;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "user_profiles")
public class UserProfile {

    @Id
    @Column(name = "supabase_user_id", nullable = false, updatable = false)
    private UUID supabaseUserId;

    @Column(nullable = false, length = 20)
    private String role;

    @OneToOne
    @JoinColumn(name = "student_id", unique = true)
    private Student student;

    @OneToOne
    @JoinColumn(name = "evaluator_id", unique = true)
    private Evaluator evaluator;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public UserProfile() {
    }

    public UUID getSupabaseUserId() {
        return supabaseUserId;
    }

    public void setSupabaseUserId(UUID supabaseUserId) {
        this.supabaseUserId = supabaseUserId;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public Student getStudent() {
        return student;
    }

    public void setStudent(Student student) {
        this.student = student;
    }

    public Evaluator getEvaluator() {
        return evaluator;
    }

    public void setEvaluator(Evaluator evaluator) {
        this.evaluator = evaluator;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}
