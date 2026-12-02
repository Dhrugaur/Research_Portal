package com.researchportal.backend;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class EvaluationAssignmentService {

    private final EvaluationAssignmentRepository assignmentRepository;
    private final PosterRepository posterRepository;
    private final EvaluatorRepository evaluatorRepository;
    private final CurrentUserService currentUserService;

    public EvaluationAssignmentService(
            EvaluationAssignmentRepository assignmentRepository,
            PosterRepository posterRepository,
            EvaluatorRepository evaluatorRepository,
            CurrentUserService currentUserService) {
        this.assignmentRepository = assignmentRepository;
        this.posterRepository = posterRepository;
        this.evaluatorRepository = evaluatorRepository;
        this.currentUserService = currentUserService;
    }

    public EvaluationAssignment createAssignment(Long posterId, Long evaluatorId) {

        Poster poster = posterRepository.findById(posterId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Poster not found"
                ));

        Evaluator evaluator = evaluatorRepository.findById(evaluatorId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Evaluator not found"
                ));

        if (assignmentRepository.existsByPosterIdAndEvaluatorId(
                posterId, evaluatorId)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "This evaluator is already assigned to this poster"
            );
        }

        EvaluationAssignment assignment = new EvaluationAssignment();
        assignment.setPoster(poster);
        assignment.setEvaluator(evaluator);

        return assignmentRepository.save(assignment);
    }

    public List<EvaluationAssignment> getAllAssignments() {
        return assignmentRepository.findAll();

    }

    public EvaluationAssignment markAsEvaluated(Long assignmentId) {
        EvaluationAssignment assignment = assignmentRepository.findById(assignmentId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Evaluation assignment not found"
                ));

        if (!currentUserService.isAdmin()) {
            Evaluator currentEvaluator = currentUserService.requireCurrentEvaluator();
            if (!assignment.getEvaluator().getId().equals(currentEvaluator.getId())) {
                throw new ResponseStatusException(
                        HttpStatus.FORBIDDEN,
                        "You are not authorized to complete another evaluator's assignment"
                );
            }
        }

        assignment.setStatus("EVALUATED");

        return assignmentRepository.save(assignment);
    }

    public List<EvaluationAssignment> getPendingAssignments() {
        return assignmentRepository.findByStatus("PENDING");
    }

    public List<EvaluationAssignment> getPendingAssignmentsForCurrentEvaluator() {
        Evaluator currentEvaluator = currentUserService.requireCurrentEvaluator();
        return assignmentRepository.findByEvaluatorIdAndStatus(currentEvaluator.getId(), "PENDING");
    }

    public EvaluatorSummary getCurrentEvaluatorSummary() {
        Evaluator currentEvaluator = currentUserService.requireCurrentEvaluator();
        return getEvaluatorSummary(currentEvaluator.getId());
    }


    public EvaluatorSummary getEvaluatorSummary(Long evaluatorId) {
        if (!evaluatorRepository.existsById(evaluatorId)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Evaluator not found"
            );
        }

        EvaluatorSummary summary = new EvaluatorSummary(evaluatorId);

        List<EvaluationAssignment> assignments =
                assignmentRepository.findByEvaluatorId(evaluatorId);

        for (EvaluationAssignment assignment : assignments) {
            summary.addAssignment(assignment.getStatus());
        }

        return summary;
    }
}