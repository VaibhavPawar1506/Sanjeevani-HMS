import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:10000'

export const axiosInstance = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor to add JWT token
axiosInstance.interceptors.request.use(
  (config) => {
    const url = config?.url || ''
    const isAuthEndpoint = typeof url === 'string' && url.startsWith('/api/auth/')
    const token = localStorage.getItem('token')
    if (token && !isAuthEndpoint) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor for error handling
axiosInstance.interceptors.response.use(
  (response) => {
    return response.data
  },
  (error) => {
    const status = error.response?.status
    const responseData = error.response?.data
    const url = error.config?.url || ''
    const message =
      responseData?.message ||
      responseData?.error ||
      error.message ||
      'Request failed'

    // Only redirect on 401 for NON-auth endpoints.
    // Auth endpoints (login/register) should let the error propagate
    // to the calling code so the user sees the error message.
    const isAuthEndpoint = typeof url === 'string' && url.includes('/api/auth/')
    if (status === 401 && !isAuthEndpoint) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }

    if (status === 403) {
      console.warn('Access denied')
    }

    return Promise.reject({
      ...responseData,
      status,
      message,
    })
  }
)

export default axiosInstance
