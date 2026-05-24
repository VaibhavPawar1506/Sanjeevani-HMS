import api from '@/api'

export const doctorAPI = {
  getMyProfile: () => api.get('/doctors/me'),
  getById: (id) => api.get(`/doctors/${id}`),
  getAll: (page = 0, size = 10) => api.get('/doctors', { params: { page, size } }),
  search: (filters = {}) => api.get('/doctors/search', { params: filters }),
}
