import api from '../api';

export const consultationAPI = {
  getMy: () => api.get('/consultations/my'),
  getByAppointment: (appointmentId) => api.get(`/consultations/appointment/${appointmentId}`),
};
