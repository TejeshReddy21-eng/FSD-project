import axios from 'axios';

const API = axios.create({ baseURL: '/api' });

// Attach JWT token to every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Auto-logout on 401
API.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// ── AUTH ─────────────────────────────────────────
export const register  = (data) => API.post('/auth/register', data);
export const login     = (data) => API.post('/auth/login', data);
export const getMe     = ()     => API.get('/auth/me');

// ── QUIZZES ──────────────────────────────────────
export const getQuizzes     = ()     => API.get('/quizzes');
export const getAllQuizzes   = ()     => API.get('/quizzes/admin/all');
export const startQuiz      = (id)   => API.get(`/quizzes/${id}/start`);
export const createQuiz     = (data) => API.post('/quizzes', data);
export const updateQuiz     = (id, data) => API.put(`/quizzes/${id}`, data);
export const deleteQuiz     = (id)   => API.delete(`/quizzes/${id}`);
export const getQuestions   = (id)   => API.get(`/quizzes/${id}/questions`);
export const addQuestion    = (id, data) => API.post(`/quizzes/${id}/questions`, data);
export const deleteQuestion = (qid)  => API.delete(`/quizzes/questions/${qid}`);

// ── RESULTS ──────────────────────────────────────
export const submitQuiz          = (data) => API.post('/results/submit', data);
export const getMyResults        = ()     => API.get('/results/my');
export const getAllResults        = ()     => API.get('/results/all');
export const downloadCertificate = (id)   =>
  API.get(`/results/${id}/certificate`, { responseType: 'blob' });

export default API;
