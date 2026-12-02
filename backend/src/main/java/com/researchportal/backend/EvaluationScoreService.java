package com.researchportal.backend;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.List;

@Service
public class EvaluationScoreService {

    private final EvaluationScoreRepository scoreRepository;
    private final EvaluationAssignmentRepository assignmentRepository;
    private final EvaluationCriterionRepository criterionRepository;
    private final CurrentUserService currentUserService;

    public EvaluationScoreService(
            EvaluationScoreRepository scoreRepository,
            EvaluationAssignmentRepository assignmentRepository,
            EvaluationCriterionRepository criterionRepository,
            CurrentUserService currentUserService) {
        this.scoreRepository = scoreRepository;
        this.assignmentRepository = assignmentRepository;
        this.criterionRepository = criterionRepository;
        this.currentUserService = currentUserService;
    }

    private EvaluationAssignment requireAccessibleAssignment(Long assignmentId) {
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
                        "You are not authorized to access or score another evaluator's assignment"
                );
            }
        }
        return assignment;
    }

    public EvaluationScore createScore(
            Long assignmentId,
            Long criterionId,
            BigDecimal marksAwarded,
            String comments) {

        EvaluationAssignment assignment = requireAccessibleAssignment(assignmentId);

        EvaluationCriterion criterion = criterionRepository.findById(criterionId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Evaluation criterion not found"
                ));

        if (marksAwarded == null
                || marksAwarded.compareTo(BigDecimal.ZERO) < 0
                || marksAwarded.compareTo(
                BigDecimal.valueOf(criterion.getMaxMarks())) > 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Marks must be between 0 and the criterion's maximum marks"
            );
        }

        if (scoreRepository.existsByAssignmentIdAndCriterionId(
                assignmentId, criterionId)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "A score already exists for this criterion on this assignment"
            );
        }

        EvaluationScore score = new EvaluationScore();
        score.setAssignment(assignment);
        score.setCriterion(criterion);
        score.setMarksAwarded(marksAwarded);
        score.setComments(comments);

        return scoreRepository.save(score);
    }

    public List<EvaluationScore> getScoresByAssignment(Long assignmentId) {
        requireAccessibleAssignment(assignmentId);

        return scoreRepository.findByAssignmentId(assignmentId);
    }

    public BigDecimal calculateWeightedTotal(Long assignmentId) {
        List<EvaluationScore> scores =
                scoreRepository.findByAssignmentId(assignmentId);

        BigDecimal total = BigDecimal.ZERO;

        for (EvaluationScore score : scores) {
            BigDecimal marks = score.getMarksAwarded();
            BigDecimal maxMarks = BigDecimal.valueOf(
                    score.getCriterion().getMaxMarks()
            );
            BigDecimal weightage = score.getCriterion().getWeightage();

            BigDecimal weightedScore = marks
                    .divide(maxMarks, 4, java.math.RoundingMode.HALF_UP)
                    .multiply(weightage);

            total = total.add(weightedScore);
        }

        return total.setScale(2, java.math.RoundingMode.HALF_UP);
    }

    public BigDecimal getWeightedTotalByAssignment(Long assignmentId) {
        requireAccessibleAssignment(assignmentId);
        return calculateWeightedTotal(assignmentId);
    }
}