import axios from 'axios';
import { supabase } from './supabaseClient';

const BASE_URL = 'http://localhost:8080/api';

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use(async config => {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ─── Helpers ────────────────────────────────────────────────────────────────
function extractError(err) {
  if (err.response) {
    // Backend returned a response (4xx / 5xx)
    const data = err.response.data;
    if (typeof data === 'string' && data.length) return data;
    if (data?.message) return data.message;
    if (data?.error) return data.error;
    return `Server error ${err.response.status}`;
  }
  if (err.request) return 'No response from server. Is the backend running?';
  return err.message || 'Unknown error';
}

// ─── Students ────────────────────────────────────────────────────────────────
export const studentsApi = {
  getAll: () => api.get('/students').then(r => r.data),
  getById: id => api.get(`/students/${id}`).then(r => r.data),
  create: data => api.post('/students', data).then(r => r.data),
};

// ─── Evaluators ──────────────────────────────────────────────────────────────
export const evaluatorsApi = {
  getAll: () => api.get('/evaluators').then(r => r.data),
  getById: id => api.get(`/evaluators/${id}`).then(r => r.data),
  create: data => api.post('/evaluators', data).then(r => r.data),
};

// ─── Posters ─────────────────────────────────────────────────────────────────
export const postersApi = {
  getAll: () => api.get('/posters').then(r => r.data),
  getById: id => api.get(`/posters/${id}`).then(r => r.data),
  create: data => api.post('/posters', data).then(r => r.data),
  updateStatus: (id, status) =>
    api.put(`/posters/${id}/status`, { status }).then(r => r.data),
  delete: id => api.delete(`/posters/${id}`),
};

// ─── Evaluation Criteria ─────────────────────────────────────────────────────
export const criteriaApi = {
  getAll: () => api.get('/criteria').then(r => r.data),
  getById: id => api.get(`/criteria/${id}`).then(r => r.data),
  create: data => api.post('/criteria', data).then(r => r.data),
  update: (id, data) => api.put(`/criteria/${id}`, data).then(r => r.data),
  delete: id => api.delete(`/criteria/${id}`),
};

// ─── Assignments ─────────────────────────────────────────────────────────────
export const assignmentsApi = {
  getAll: () => api.get('/assignments').then(r => r.data),
  getPending: () => api.get('/assignments/pending').then(r => r.data),
  create: (posterId, evaluatorId) =>
    api
      .post('/assignments', null, { params: { posterId, evaluatorId } })
      .then(r => r.data),
  markEvaluated: id =>
    api.patch(`/assignments/${id}/evaluate`).then(r => r.data),
  getEvaluatorSummary: evaluatorId =>
    api.get(`/assignments/evaluator/${evaluatorId}/summary`).then(r => r.data),
};

// ─── Evaluation Scores ───────────────────────────────────────────────────────
export const scoresApi = {
  getByAssignment: assignmentId =>
    api.get(`/scores/assignment/${assignmentId}`).then(r => r.data),
  getWeightedTotal: assignmentId =>
    api.get(`/scores/assignment/${assignmentId}/total`).then(r => r.data),
  create: (assignmentId, criterionId, marksAwarded, comments) =>
    api
      .post('/scores', null, {
        params: { assignmentId, criterionId, marksAwarded, comments },
      })
      .then(r => r.data),
};

// ─── Rankings ────────────────────────────────────────────────────────────────
export const rankingsApi = {
  getAll: () => api.get('/rankings').then(r => r.data),
};

export { extractError };
export default api;
