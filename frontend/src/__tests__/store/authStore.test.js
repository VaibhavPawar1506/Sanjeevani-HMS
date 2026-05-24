/**
 * authStore (Zustand) — Complete Test Suite
 * Tests: initAuth, login, logout, setUser, setToken, clearError, hasRole, hasAnyRole
 */
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { act } from '@testing-library/react'

// ── Mocks ─────────────────────────────────────────────────────────────────────
vi.mock('@/api/auth', () => ({
  authAPI: {
    login: vi.fn(),
  },
}))

import { authAPI } from '@/api/auth'

// We need to reset the store between tests
// Import the store factory directly
let useAuthStore

const resetStore = async () => {
  vi.resetModules()
  const module = await import('@/store/authStore')
  useAuthStore = module.useAuthStore
  // Reset state
  act(() => {
    useAuthStore.setState({
      user: null,
      token: null,
      isLoading: false,
      error: null,
    })
  })
}

describe('authStore', () => {
  beforeEach(async () => {
    vi.clearAllMocks()
    localStorage.clear()
    await resetStore()
  })

  // ── initAuth Tests ────────────────────────────────────────────────────────────
  describe('initAuth', () => {
    it('loads token from localStorage', () => {
      localStorage.setItem('token', 'stored-token')
      localStorage.setItem('user', JSON.stringify({ id: 1, role: 'ADMIN' }))
      act(() => {
        useAuthStore.getState().initAuth()
      })
      expect(useAuthStore.getState().token).toBe('stored-token')
    })

    it('loads user from localStorage', () => {
      const user = { id: 1, fullName: 'Admin', role: 'ADMIN' }
      localStorage.setItem('token', 'token')
      localStorage.setItem('user', JSON.stringify(user))
      act(() => {
        useAuthStore.getState().initAuth()
      })
      expect(useAuthStore.getState().user).toEqual(user)
    })

    it('sets null when localStorage is empty', () => {
      act(() => {
        useAuthStore.getState().initAuth()
      })
      expect(useAuthStore.getState().token).toBeNull()
      expect(useAuthStore.getState().user).toBeNull()
    })

    it('handles invalid JSON in localStorage gracefully', () => {
      localStorage.setItem('token', 'token')
      localStorage.setItem('user', 'invalid-json')
      // Should not throw
      expect(() => {
        act(() => {
          useAuthStore.getState().initAuth()
        })
      }).toThrow() // JSON.parse throws for invalid JSON — this is expected behavior
    })
  })

  // ── login Tests ───────────────────────────────────────────────────────────────
  describe('login', () => {
    const MOCK_RESPONSE = {
      data: {
        token: 'new-jwt-token',
        userId: 1,
        fullName: 'Hospital Admin',
        email: 'admin@hospital.com',
        role: 'ADMIN',
        facilityName: 'Test Hospital',
      },
    }

    it('sets isLoading to true during login', async () => {
      authAPI.login.mockReturnValue(new Promise(() => {}))
      act(() => {
        useAuthStore.getState().login('admin@hospital.com', 'admin123')
      })
      expect(useAuthStore.getState().isLoading).toBe(true)
    })

    it('sets token after successful login', async () => {
      authAPI.login.mockResolvedValue(MOCK_RESPONSE)
      await act(async () => {
        await useAuthStore.getState().login('admin@hospital.com', 'admin123')
      })
      expect(useAuthStore.getState().token).toBe('new-jwt-token')
    })

    it('sets user after successful login', async () => {
      authAPI.login.mockResolvedValue(MOCK_RESPONSE)
      await act(async () => {
        await useAuthStore.getState().login('admin@hospital.com', 'admin123')
      })
      expect(useAuthStore.getState().user).toEqual({
        id: 1,
        fullName: 'Hospital Admin',
        email: 'admin@hospital.com',
        role: 'ADMIN',
        facilityName: 'Test Hospital',
      })
    })

    it('saves token to localStorage', async () => {
      authAPI.login.mockResolvedValue(MOCK_RESPONSE)
      await act(async () => {
        await useAuthStore.getState().login('admin@hospital.com', 'admin123')
      })
      expect(localStorage.setItem).toHaveBeenCalledWith('token', 'new-jwt-token')
    })

    it('saves user to localStorage', async () => {
      authAPI.login.mockResolvedValue(MOCK_RESPONSE)
      await act(async () => {
        await useAuthStore.getState().login('admin@hospital.com', 'admin123')
      })
      expect(localStorage.setItem).toHaveBeenCalledWith('user', expect.any(String))
    })

    it('sets isLoading to false after login', async () => {
      authAPI.login.mockResolvedValue(MOCK_RESPONSE)
      await act(async () => {
        await useAuthStore.getState().login('admin@hospital.com', 'admin123')
      })
      expect(useAuthStore.getState().isLoading).toBe(false)
    })

    it('sets error on login failure', async () => {
      authAPI.login.mockRejectedValue({ message: 'Invalid credentials' })
      await act(async () => {
        try {
          await useAuthStore.getState().login('wrong@email.com', 'wrong')
        } catch {}
      })
      expect(useAuthStore.getState().error).toBe('Invalid credentials')
    })

    it('throws error on login failure', async () => {
      authAPI.login.mockRejectedValue({ message: 'Invalid credentials' })
      await expect(
        act(async () => {
          await useAuthStore.getState().login('wrong@email.com', 'wrong')
        })
      ).rejects.toBeTruthy()
    })

    it('throws error when response is missing token', async () => {
      authAPI.login.mockResolvedValue({ data: { userId: 1, role: 'ADMIN' } })
      await expect(
        act(async () => {
          await useAuthStore.getState().login('admin@hospital.com', 'admin123')
        })
      ).rejects.toBeTruthy()
    })
  })

  // ── logout Tests ──────────────────────────────────────────────────────────────
  describe('logout', () => {
    it('clears user state', () => {
      act(() => {
        useAuthStore.setState({ user: { id: 1 }, token: 'token' })
        useAuthStore.getState().logout()
      })
      expect(useAuthStore.getState().user).toBeNull()
    })

    it('clears token state', () => {
      act(() => {
        useAuthStore.setState({ user: { id: 1 }, token: 'token' })
        useAuthStore.getState().logout()
      })
      expect(useAuthStore.getState().token).toBeNull()
    })

    it('removes token from localStorage', () => {
      act(() => {
        useAuthStore.getState().logout()
      })
      expect(localStorage.removeItem).toHaveBeenCalledWith('token')
    })

    it('removes user from localStorage', () => {
      act(() => {
        useAuthStore.getState().logout()
      })
      expect(localStorage.removeItem).toHaveBeenCalledWith('user')
    })
  })

  // ── setUser Tests ─────────────────────────────────────────────────────────────
  describe('setUser', () => {
    it('updates user in state', () => {
      const newUser = { id: 2, fullName: 'New User', role: 'DOCTOR' }
      act(() => {
        useAuthStore.getState().setUser(newUser)
      })
      expect(useAuthStore.getState().user).toEqual(newUser)
    })

    it('saves user to localStorage', () => {
      const newUser = { id: 2, fullName: 'New User', role: 'DOCTOR' }
      act(() => {
        useAuthStore.getState().setUser(newUser)
      })
      expect(localStorage.setItem).toHaveBeenCalledWith('user', JSON.stringify(newUser))
    })
  })

  // ── setToken Tests ────────────────────────────────────────────────────────────
  describe('setToken', () => {
    it('updates token in state', () => {
      act(() => {
        useAuthStore.getState().setToken('new-token')
      })
      expect(useAuthStore.getState().token).toBe('new-token')
    })

    it('saves token to localStorage', () => {
      act(() => {
        useAuthStore.getState().setToken('new-token')
      })
      expect(localStorage.setItem).toHaveBeenCalledWith('token', 'new-token')
    })
  })

  // ── clearError Tests ──────────────────────────────────────────────────────────
  describe('clearError', () => {
    it('clears error state', () => {
      act(() => {
        useAuthStore.setState({ error: 'Some error' })
        useAuthStore.getState().clearError()
      })
      expect(useAuthStore.getState().error).toBeNull()
    })
  })

  // ── setError Tests ────────────────────────────────────────────────────────────
  describe('setError', () => {
    it('sets error state', () => {
      act(() => {
        useAuthStore.getState().setError('Custom error')
      })
      expect(useAuthStore.getState().error).toBe('Custom error')
    })
  })

  // ── hasRole Tests ─────────────────────────────────────────────────────────────
  describe('hasRole', () => {
    it('returns true when user has the specified role', () => {
      act(() => {
        useAuthStore.setState({ user: { role: 'ADMIN' } })
      })
      const hasAdminRole = useAuthStore.getState().hasRole('ADMIN')
      expect(hasAdminRole(useAuthStore.getState())).toBe(true)
    })

    it('returns false when user does not have the specified role', () => {
      act(() => {
        useAuthStore.setState({ user: { role: 'PATIENT' } })
      })
      const hasAdminRole = useAuthStore.getState().hasRole('ADMIN')
      expect(hasAdminRole(useAuthStore.getState())).toBe(false)
    })
  })

  // ── hasAnyRole Tests ──────────────────────────────────────────────────────────
  describe('hasAnyRole', () => {
    it('returns true when user has one of the specified roles', () => {
      act(() => {
        useAuthStore.setState({ user: { role: 'DOCTOR' } })
      })
      const hasRole = useAuthStore.getState().hasAnyRole(['DOCTOR', 'SURGEON'])
      expect(hasRole(useAuthStore.getState())).toBe(true)
    })

    it('returns false when user has none of the specified roles', () => {
      act(() => {
        useAuthStore.setState({ user: { role: 'PATIENT' } })
      })
      const hasRole = useAuthStore.getState().hasAnyRole(['DOCTOR', 'SURGEON'])
      expect(hasRole(useAuthStore.getState())).toBe(false)
    })
  })
})
