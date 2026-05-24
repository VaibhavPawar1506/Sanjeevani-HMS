import api from '@/api'

export const prescriptionAPI = {
  create: (data) => api.post('/prescriptions', data),
  getMy: () => api.get('/prescriptions/my'),
  getByPatient: (patientIdentifier) => api.get(`/prescriptions/patient/${encodeURIComponent(patientIdentifier)}`),
  getById: (id) => api.get(`/prescriptions/${id}`),
}
