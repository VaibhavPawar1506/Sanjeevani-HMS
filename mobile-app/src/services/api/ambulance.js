import api from '../api';

export const ambulanceAPI = {
  getById: (id) => api.get(`/ambulances/${id}`),
  getAvailable: () => api.get('/ambulances/available'),
};
