package com.researchportal.backend;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/rankings")
@PreAuthorize("hasAnyRole('STUDENT', 'ADMIN', 'EVALUATOR')")
public class PosterRankingController {

    private final PosterRankingService rankingService;

    public PosterRankingController(PosterRankingService rankingService) {
        this.rankingService = rankingService;
    }

    @GetMapping
    public List<PosterRanking> getRankings() {
        return rankingService.getRankings();
    }
}