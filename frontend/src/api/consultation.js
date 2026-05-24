import api from './index'

export const consultationAPI = {
  create: async (data) => {
    const response = await api.post('/consultations', data)
    return response
  },
  
  getByAppointment: async (appointmentId) => {
    const response = await api.get(`/consultations/appointment/${appointmentId}`)
    return response
  }
}
