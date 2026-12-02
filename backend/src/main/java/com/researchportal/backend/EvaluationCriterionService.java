package com.researchportal.backend;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class EvaluationCriterionService {

    private final EvaluationCriterionRepository criterionRepository;

    public EvaluationCriterionService(
            EvaluationCriterionRepository criterionRepository) {
        this.criterionRepository = criterionRepository;
    }

    public EvaluationCriterion createCriterion(EvaluationCriterion criterion) {
        if (criterionRepository.existsByName(criterion.getName())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "An evaluation criterion with this name already exists"
            );
        }

        return criterionRepository.save(criterion);
    }

    public List<EvaluationCriterion> getAllCriteria() {
        return criterionRepository.findAll();
    }

    public EvaluationCriterion getCriterionById(Long id) {
        return criterionRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Evaluation criterion not found"
                ));
    }

    public EvaluationCriterion updateCriterion(
            Long id, EvaluationCriterion updatedCriterion) {

        EvaluationCriterion existingCriterion = getCriterionById(id);

        if (!existingCriterion.getName().equals(updatedCriterion.getName())
                && criterionRepository.existsByName(updatedCriterion.getName())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "An evaluation criterion with this name already exists"
            );
        }

        existingCriterion.setName(updatedCriterion.getName());
        existingCriterion.setMaxMarks(updatedCriterion.getMaxMarks());
        existingCriterion.setWeightage(updatedCriterion.getWeightage());

        return criterionRepository.save(existingCriterion);
    }

    public void deleteCriterion(Long id) {
        EvaluationCriterion criterion = getCriterionById(id);
        criterionRepository.delete(criterion);
    }
}