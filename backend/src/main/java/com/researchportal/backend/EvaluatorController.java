package com.researchportal.backend;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/evaluators")
@PreAuthorize("hasRole('ADMIN')")
public class EvaluatorController {

    private final EvaluatorService evaluatorService;

    public EvaluatorController(EvaluatorService evaluatorService) {
        this.evaluatorService = evaluatorService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Evaluator registerEvaluator(@Valid @RequestBody Evaluator evaluator) {
        return evaluatorService.registerEvaluator(evaluator);
    }

    @GetMapping
    public List<Evaluator> getAllEvaluators() {
        return evaluatorService.getAllEvaluators();
    }

    @GetMapping("/{id}")
    public Evaluator getEvaluatorById(@PathVariable Long id) {
        return evaluatorService.getEvaluatorById(id);
    }
}