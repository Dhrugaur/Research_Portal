// posterService.js — paths relative to baseURL http://localhost:8080/api
import api from './api';

export const getPosters         = ()            => api.get('/posters').then(r => r.data);
export const getPosterById      = id            => api.get(`/posters/${id}`).then(r => r.data);
export const createPoster       = body          => api.post('/posters', body).then(r => r.data);
export const updatePosterStatus = (id, status)  => api.put(`/posters/${id}/status`, { status }).then(r => r.data);
export const deletePoster       = id            => api.delete(`/posters/${id}`);
