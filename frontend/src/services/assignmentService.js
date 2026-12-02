// assignmentService.js — paths relative to baseURL http://localhost:8080/api
import api from './api';

export const getAssignments          = ()  => api.get('/assignments').then(r => r.data);
export const getPendingAssignments   = ()  => api.get('/assignments/pending').then(r => r.data);
export const getMyPendingAssignments = ()  => api.get('/assignments/my/pending').then(r => r.data);
export const getMyEvaluatorSummary   = ()  => api.get('/assignments/my/summary').then(r => r.data);

// Backend expects query params: POST /api/assignments?posterId=X&evaluatorId=Y
export const createAssignment = (posterId, evaluatorId) =>
  api.post('/assignments', null, { params: { posterId, evaluatorId } }).then(r => r.data);

export const markAsEvaluated     = id          => api.patch(`/assignments/${id}/evaluate`).then(r => r.data);
export const getEvaluatorSummary = evaluatorId => api.get(`/assignments/evaluator/${evaluatorId}/summary`).then(r => r.data);
