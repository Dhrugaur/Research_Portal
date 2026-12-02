package com.researchportal.backend;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/assignments")
public class EvaluationAssignmentController {

    private final EvaluationAssignmentService assignmentService;

    public EvaluationAssignmentController(
            EvaluationAssignmentService assignmentService) {
        this.assignmentService = assignmentService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('ADMIN')")
    public EvaluationAssignment createAssignment(
            @RequestParam Long posterId,
            @RequestParam Long evaluatorId) {
        return assignmentService.createAssignment(posterId, evaluatorId);
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public List<EvaluationAssignment> getAllAssignments() {
        return assignmentService.getAllAssignments();
    }

    @GetMapping("/pending")
    @PreAuthorize("hasRole('ADMIN')")
    public List<EvaluationAssignment> getPendingAssignments() {
        return assignmentService.getPendingAssignments();
    }

    @GetMapping("/my/pending")
    @PreAuthorize("hasRole('EVALUATOR')")
    public List<EvaluationAssignment> getMyPendingAssignments() {
        return assignmentService.getPendingAssignmentsForCurrentEvaluator();
    }

    @GetMapping("/my/summary")
    @PreAuthorize("hasRole('EVALUATOR')")
    public EvaluatorSummary getMySummary() {
        return assignmentService.getCurrentEvaluatorSummary();
    }

    @PatchMapping("/{id}/evaluate")
    @PreAuthorize("hasAnyRole('EVALUATOR', 'ADMIN')")
    public EvaluationAssignment markAsEvaluated(@PathVariable Long id) {
        return assignmentService.markAsEvaluated(id);
    }


    @GetMapping("/evaluator/{evaluatorId}/summary")
    @PreAuthorize("hasRole('ADMIN')")
    public EvaluatorSummary getEvaluatorSummary(
            @PathVariable Long evaluatorId) {
        return assignmentService.getEvaluatorSummary(evaluatorId);
    }

}