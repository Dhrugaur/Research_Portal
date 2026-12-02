package com.researchportal.backend;

import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class PosterRankingService {

    private final EvaluationAssignmentRepository assignmentRepository;
    private final EvaluationScoreService scoreService;

    public PosterRankingService(
            EvaluationAssignmentRepository assignmentRepository,
            EvaluationScoreService scoreService) {
        this.assignmentRepository = assignmentRepository;
        this.scoreService = scoreService;
    }

    public List<PosterRanking> getRankings() {
        List<EvaluationAssignment> evaluatedAssignments =
                assignmentRepository.findByStatus("EVALUATED");

        Map<Long, PosterScoreSummary> summaries = new HashMap<>();

        for (EvaluationAssignment assignment : evaluatedAssignments) {
            Long posterId = assignment.getPoster().getId();

            BigDecimal weightedScore =
                    scoreService.calculateWeightedTotal(assignment.getId());

            PosterScoreSummary summary = summaries.computeIfAbsent(
                    posterId,
                    id -> new PosterScoreSummary(
                            id,
                            assignment.getPoster().getTitle()
                    )
            );

            summary.addScore(weightedScore);
        }

        List<PosterRanking> rankings = new ArrayList<>();

        for (PosterScoreSummary summary : summaries.values()) {
            BigDecimal averageScore = summary.getAverageScore();

            rankings.add(new PosterRanking(
                    summary.posterId,
                    summary.title,
                    averageScore,
                    0
            ));
        }

        rankings.sort(
                Comparator.comparing(PosterRanking::getAverageScore).reversed()
        );

        int rank = 0;
        int position = 0;
        BigDecimal previousScore = null;

        for (PosterRanking ranking : rankings) {
            position++;

            if (previousScore == null
                    || ranking.getAverageScore().compareTo(previousScore) != 0) {
                rank = position;
                previousScore = ranking.getAverageScore();
            }

            // Assign the rank using the helper method added in the next step.
            ranking.setRank(rank);
        }

        return rankings;
    }

    private static class PosterScoreSummary {
        private final Long posterId;
        private final String title;
        private BigDecimal total = BigDecimal.ZERO;
        private int count = 0;

        private PosterScoreSummary(Long posterId, String title) {
            this.posterId = posterId;
            this.title = title;
        }

        private void addScore(BigDecimal score) {
            total = total.add(score);
            count++;
        }

        private BigDecimal getAverageScore() {
            return total.divide(
                    BigDecimal.valueOf(count),
                    2,
                    RoundingMode.HALF_UP
            );
        }
    }
}