// criteriaService.js — paths relative to baseURL http://localhost:8080/api
import api from './api';

export const getCriteria      = ()          => api.get('/criteria').then(r => r.data);
export const getCriterionById = id          => api.get(`/criteria/${id}`).then(r => r.data);
export const createCriterion  = body        => api.post('/criteria', body).then(r => r.data);
export const updateCriterion  = (id, body)  => api.put(`/criteria/${id}`, body).then(r => r.data);
export const deleteCriterion  = id          => api.delete(`/criteria/${id}`);
