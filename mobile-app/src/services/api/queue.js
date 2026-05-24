import api from '../api';

export const queueAPI = {
  getActiveToken: (patientId) => api.get(`/queue/active/${patientId}`),
  getSession: (doctorId, date) => api.get('/queue/sessions', { params: { doctorId, date } }),
  getSessionTokens: (sessionId) => api.get(`/queue/sessions/${sessionId}/tokens`),
};
