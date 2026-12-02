// rankingService.js — paths relative to baseURL http://localhost:8080/api
import api from './api';

export const getRankings = () => api.get('/rankings').then(r => r.data);
