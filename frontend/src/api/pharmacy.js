import api from '@/api'

export const pharmacyAPI = {
  create: (data) => api.post('/medicines', data),
  update: (id, data) => api.put(`/medicines/${id}`, data),
  getById: (id) => api.get(`/medicines/${id}`),
  getAll: (page = 0, size = 20) => api.get('/medicines', { params: { page, size } }),
  search: (name, page = 0, size = 20) => api.get('/medicines/search', { params: { name, page, size } }),
  delete: (id) => api.delete(`/medicines/${id}`),
  updateStock: (id, quantity) => api.put(`/medicines/${id}/stock`, null, { params: { quantity } }),
  dispense: (id, quantity) => api.put(`/medicines/${id}/dispense`, null, { params: { quantity } }),
  dispenseBatch: (data) => api.post('/medicines/dispense-batch', data),
}
