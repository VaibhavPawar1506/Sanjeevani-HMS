import api from '../api';

export const doctorAPI = {
  getAll: (page = 0, size = 10) => api.get('/doctors', { params: { page, size } }),
  getById: (id) => api.get(`/doctors/${id}`),
};
