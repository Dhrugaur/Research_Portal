package com.researchportal.backend;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;

@RestController
@RequestMapping("/api/scores")
@PreAuthorize("hasAnyRole('EVALUATOR', 'ADMIN')")
public class EvaluationScoreController {

    private final EvaluationScoreService scoreService;

    public EvaluationScoreController(EvaluationScoreService scoreService) {
        this.scoreService = scoreService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public EvaluationScore createScore(
            @RequestParam Long assignmentId,
            @RequestParam Long criterionId,
            @RequestParam BigDecimal marksAwarded,
            @RequestParam(required = false) String comments) {

        return scoreService.createScore(
                assignmentId,
                criterionId,
                marksAwarded,
                comments
        );
    }

    @GetMapping("/assignment/{assignmentId}")
    public java.util.List<EvaluationScore> getScoresByAssignment(
            @PathVariable Long assignmentId) {
        return scoreService.getScoresByAssignment(assignmentId);
    }

    @GetMapping("/assignment/{assignmentId}/total")
    public java.math.BigDecimal getWeightedTotalByAssignment(
            @PathVariable Long assignmentId) {
        return scoreService.getWeightedTotalByAssignment(assignmentId);
    }
}