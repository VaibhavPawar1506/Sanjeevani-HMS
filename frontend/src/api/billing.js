import api from '@/api'

export const billingAPI = {
  generate: (data) => api.post('/bills/generate', data),
  pay: (id, data) => api.put(`/bills/${id}/pay`, data),
  getMy: () => api.get('/bills/my'),
  getByPatient: (patientId) => api.get(`/bills/patient/${patientId}`),
  getAll: () => api.get('/bills'),
}
