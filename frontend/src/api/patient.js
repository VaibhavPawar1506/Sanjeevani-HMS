import api from '@/api'

export const patientAPI = {
  getMyProfile: () => api.get('/patients/me'),
  getById: (id) => api.get(`/patients/${id}`),
  getAll: (page = 0, size = 10, search = '') => api.get('/patients', { params: { page, size, search } }),
  quickRegister: (data) => api.post('/patients/quick-register', data),
  getVitals: (id) => api.get(`/patients/${id}/vitals`),
  recordVitals: (id, data) => api.post(`/patients/${id}/vitals`, data),
}
