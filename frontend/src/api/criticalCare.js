import api from '@/api'

export const criticalCareAPI = {
  recommend: (data) => api.post('/api/v1/critical-care/recommend', data),
  getPending: () => api.get('/api/v1/critical-care/pending'),
}
