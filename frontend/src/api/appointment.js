import api from '@/api'

export const appointmentAPI = {
  book: (data) => api.post('/appointments', data),
  confirm: (id) => api.put(`/appointments/${id}/confirm`),
  complete: (id) => api.put(`/appointments/${id}/complete`),
  cancel: (id) => api.put(`/appointments/${id}/cancel`),
  reschedule: (id, data) => api.put(`/appointments/${id}/reschedule`, data),
  recordVitals: (id, data) => api.put(`/appointments/${id}/vitals`, data),
  getMy: () => api.get('/appointments/my'),
  filter: (params = {}) => api.get('/appointments/filter', { params }),
  billingPending: () => api.get('/appointments/billing-pending'),
  joinVideo: (id) => api.post(`/appointments/${id}/video/join`),
}
