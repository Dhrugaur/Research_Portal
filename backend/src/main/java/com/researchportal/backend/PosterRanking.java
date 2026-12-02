package com.researchportal.backend;

import java.math.BigDecimal;

public class PosterRanking {

    private Long posterId;
    private String title;
    private BigDecimal averageScore;
    private int rank;

    public PosterRanking(
            Long posterId,
            String title,
            BigDecimal averageScore,
            int rank) {
        this.posterId = posterId;
        this.title = title;
        this.averageScore = averageScore;
        this.rank = rank;
    }

    public Long getPosterId() {
        return posterId;
    }

    public String getTitle() {
        return title;
    }

    public BigDecimal getAverageScore() {
        return averageScore;
    }

    public int getRank() {
        return rank;
    }

    public void setRank(int rank) {
        this.rank = rank;
    }
}