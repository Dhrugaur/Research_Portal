package com.researchportal.backend;

public class EvaluatorSummary {

    private Long evaluatorId;
    private int totalAssignments;
    private int pendingAssignments;
    private int evaluatedAssignments;

    public EvaluatorSummary(Long evaluatorId) {
        this.evaluatorId = evaluatorId;
    }

    public Long getEvaluatorId() {
        return evaluatorId;
    }

    public int getTotalAssignments() {
        return totalAssignments;
    }

    public int getPendingAssignments() {
        return pendingAssignments;
    }

    public int getEvaluatedAssignments() {
        return evaluatedAssignments;
    }

    public void addAssignment(String status) {
        totalAssignments++;

        if ("PENDING".equals(status)) {
            pendingAssignments++;
        } else if ("EVALUATED".equals(status)) {
            evaluatedAssignments++;
        }
    }
}