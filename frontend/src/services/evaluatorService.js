// evaluatorService.js — paths relative to baseURL http://localhost:8080/api
import api from './api';

export const getEvaluators    = ()   => api.get('/evaluators').then(r => r.data);
export const getEvaluatorById = id   => api.get(`/evaluators/${id}`).then(r => r.data);
export const createEvaluator  = body => api.post('/evaluators', body).then(r => r.data);
