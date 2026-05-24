import api from '@/api'

export const admissionAPI = {
  admit: (data) => api.post('/admissions', data),
  discharge: (id) => api.put(`/admissions/${id}/discharge`),
  getActive: () => api.get('/admissions/active'),
  getPending: () => api.get('/admissions/pending'),
  search: (name, status = 'PENDING_BED_ASSIGNMENT') => api.get('/admissions/search', { params: { name, status } }),
  getByPatient: (patientId) => api.get(`/admissions/patient/${patientId}`),
  assignBed: (id, bedId) => api.put(`/admissions/${id}/assign-bed`, null, { params: { bedId } }),
}
