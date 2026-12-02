// scoreService.js — paths relative to baseURL http://localhost:8080/api
// Backend expects query params: POST /api/scores?assignmentId=X&criterionId=Y&marksAwarded=Z&comments=...
import api from './api';

export const createScore = (assignmentId, criterionId, marksAwarded, comments) =>
  api.post('/scores', null, {
    params: {
      assignmentId,
      criterionId,
      marksAwarded,
      ...(comments ? { comments } : {}),
    },
  }).then(r => r.data);

export const getScoresByAssignment = assignmentId =>
  api.get(`/scores/assignment/${assignmentId}`).then(r => r.data);

export const getWeightedTotal = assignmentId =>
  api.get(`/scores/assignment/${assignmentId}/total`).then(r => r.data);
