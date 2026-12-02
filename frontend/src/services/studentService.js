// studentService.js — paths relative to baseURL http://localhost:8080/api
import api from './api';

export const getStudents    = ()   => api.get('/students').then(r => r.data);
export const getStudentById = id   => api.get(`/students/${id}`).then(r => r.data);
export const createStudent  = body => api.post('/students', body).then(r => r.data);
