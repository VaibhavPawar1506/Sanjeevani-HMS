import { create } from 'zustand'
import { authAPI } from '@/api/auth'

export const useAuthStore = create((set) => ({
  user: null,
  token: null,
  isLoading: false,
  error: null,

  // Initialize auth from localStorage
  initAuth: () => {
    const token = localStorage.getItem('token')
    const userStr = localStorage.getItem('user')
    const user = userStr ? JSON.parse(userStr) : null
    set({ token, user })
  },

  // Login
  login: async (email, password) => {
    set({ isLoading: true, error: null })
    try {
      const response = await authAPI.login({ usernameOrEmail: email, password })
      const payload = response?.data || response
      const { token } = payload

      const user = {
        id: payload.userId,
        fullName: payload.fullName,
        email: payload.email,
        role: payload.role,
        facilityName: payload.facilityName,
      }

      if (!token || !user?.id || !user?.email || !user?.role) {
        throw new Error('Invalid login response from server')
      }

      localStorage.setItem('token', token)
      localStorage.setItem('user', JSON.stringify(user))
      
      set({ user, token, isLoading: false })
      return payload
    } catch (error) {
      const errorMessage =
        error?.message ||
        error?.response?.data?.message ||
        error?.error ||
        'Login failed. Please check your credentials.'
      set({ error: errorMessage, isLoading: false })
      throw error
    }
  },

  // Logout
  logout: () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    set({ user: null, token: null, isLoading: false, error: null })
    window.location.href = '/login'
  },

  // Update user
  setUser: (user) => {
    set({ user })
    localStorage.setItem('user', JSON.stringify(user))
  },

  // Update token
  setToken: (token) => {
    set({ token })
    localStorage.setItem('token', token)
  },

  // Clear error
  clearError: () => set({ error: null }),

  // Set error
  setError: (error) => set({ error }),

  // Check if user has specific role
  hasRole: (role) => {
    return (state) => state.user?.role === role
  },

  // Check if user has any of the roles
  hasAnyRole: (roles) => {
    return (state) => roles.includes(state.user?.role)
  },
}))
