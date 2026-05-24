import axiosInstance from '@/api/axios'

// Centralized API helper - all calls go through this
const api = {
  get: (url, config) => axiosInstance.get(`/api${url}`, config),
  post: (url, data, config) => axiosInstance.post(`/api${url}`, data, config),
  put: (url, data, config) => axiosInstance.put(`/api${url}`, data, config),
  delete: (url, config) => axiosInstance.delete(`/api${url}`, config),
}

export default api

// Re-export all module APIs for convenience
export { authAPI } from './auth'
export { patientAPI } from './patient'
export { doctorAPI } from './doctor'
export { appointmentAPI } from './appointment'
export { labAPI } from './lab'
export { billingAPI } from './billing'
export { wardAPI } from './ward'
export { admissionAPI } from './admission'
export { prescriptionAPI } from './prescription'
export { pharmacyAPI } from './pharmacy'
export { adminAPI } from './admin'
