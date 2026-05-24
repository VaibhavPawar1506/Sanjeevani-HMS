import api from '@/api'

export const wardAPI = {
  create: (data) => api.post('/wards', data),
  getAll: () => api.get('/wards'),
  getById: (id) => api.get(`/wards/${id}`),
  getAvailableBeds: () => api.get('/wards/beds/available'),
  updateBedStatus: (bedId, status) =>
    api.put(`/wards/beds/${bedId}/status`, null, { params: { status } }),
}
