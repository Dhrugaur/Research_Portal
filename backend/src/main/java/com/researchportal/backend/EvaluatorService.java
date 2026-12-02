package com.researchportal.backend;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class EvaluatorService {

    private final EvaluatorRepository evaluatorRepository;

    public EvaluatorService(EvaluatorRepository evaluatorRepository) {
        this.evaluatorRepository = evaluatorRepository;
    }

    public Evaluator registerEvaluator(Evaluator evaluator) {
        if (evaluatorRepository.existsByEmail(evaluator.getEmail())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "An evaluator with this email already exists"
            );
        }

        return evaluatorRepository.save(evaluator);
    }

    public List<Evaluator> getAllEvaluators() {
        return evaluatorRepository.findAll();
    }

    public Evaluator getEvaluatorById(Long id) {
        return evaluatorRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Evaluator not found with id: " + id
                ));
    }
}