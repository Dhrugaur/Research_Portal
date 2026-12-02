package com.researchportal.backend;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/criteria")
public class EvaluationCriterionController {

    private final EvaluationCriterionService criterionService;

    public EvaluationCriterionController(
            EvaluationCriterionService criterionService) {
        this.criterionService = criterionService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('ADMIN')")
    public EvaluationCriterion createCriterion(
            @Valid @RequestBody EvaluationCriterion criterion) {
        return criterionService.createCriterion(criterion);
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('EVALUATOR', 'ADMIN', 'STUDENT')")
    public List<EvaluationCriterion> getAllCriteria() {
        return criterionService.getAllCriteria();
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('EVALUATOR', 'ADMIN', 'STUDENT')")
    public EvaluationCriterion getCriterionById(@PathVariable Long id) {
        return criterionService.getCriterionById(id);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public EvaluationCriterion updateCriterion(
            @PathVariable Long id,
            @Valid @RequestBody EvaluationCriterion criterion) {
        return criterionService.updateCriterion(id, criterion);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasRole('ADMIN')")
    public void deleteCriterion(@PathVariable Long id) {
        criterionService.deleteCriterion(id);
    }
}