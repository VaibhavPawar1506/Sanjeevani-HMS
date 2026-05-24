/**
 * Reusable auth store mock factory.
 * Call mockAuthStore(overrides) to get a vi.fn()-based mock.
 */
import { vi } from 'vitest'

export const DEFAULT_ADMIN_USER = {
  id: 1,
  fullName: 'Hospital Admin',
  email: 'admin@hospital.com',
  role: 'ADMIN',
  phone: '+919000000001',
}

export const DEFAULT_DOCTOR_USER = {
  id: 2,
  fullName: 'Dr. Alice Hart',
  email: 'alice@hospital.com',
  role: 'DOCTOR',
}

export const DEFAULT_PATIENT_USER = {
  id: 3,
  fullName: 'John Doe',
  email: 'john@test.com',
  role: 'PATIENT',
}

export const DEFAULT_NURSE_USER = {
  id: 4,
  fullName: 'Nurse Mary',
  email: 'nurse@hospital.com',
  role: 'NURSE',
}

export const DEFAULT_RECEPTIONIST_USER = {
  id: 5,
  fullName: 'Receptionist Jane',
  email: 'receptionist@hospital.com',
  role: 'RECEPTIONIST',
}

/**
 * Returns a mock for useAuthStore.
 * @param {object} overrides - Partial state overrides
 */
export const mockAuthStore = (overrides = {}) => ({
  user: DEFAULT_ADMIN_USER,
  token: 'mock-jwt-token',
  isLoading: false,
  error: null,
  login: vi.fn().mockResolvedValue({}),
  logout: vi.fn(),
  initAuth: vi.fn(),
  clearError: vi.fn(),
  setUser: vi.fn(),
  setToken: vi.fn(),
  setError: vi.fn(),
  ...overrides,
})

/**
 * Applies the mock to the authStore module.
 * Usage: vi.mock('@/store/authStore', () => ({ useAuthStore: () => mockAuthStore() }))
 */
export const applyAuthStoreMock = (overrides = {}) => ({
  useAuthStore: vi.fn(() => mockAuthStore(overrides)),
})
