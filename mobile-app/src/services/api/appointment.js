import api from '../api';

export const appointmentAPI = {
  book: (data) => api.post('/appointments', data),
  cancel: (id) => api.put(`/appointments/${id}/cancel`),
  reschedule: (id, data) => api.put(`/appointments/${id}/reschedule`, data),
  getMy: () => api.get('/appointments/my'),
  joinVideo: (id) => api.post(`/appointments/${id}/video/join`),
};
