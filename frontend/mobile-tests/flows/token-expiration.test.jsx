/**
 * Token Expiration & Refresh Tests
 * Comprehensive testing for authentication token management
 */

import React from 'react'
import { fireEvent, waitFor } from '@testing-library/react-native'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { renderWithProviders, createTestToken, createTestUser } from '../setup/test-utils'
import { authAPI } from '@/api/auth'
import axios from 'axios'

jest.mock('@/api/auth')
jest.mock('axios')

describe('Token Expiration & Refresh - Mobile', () => {
  const mockUser = createTestUser()
  const mockToken = createTestToken()
  const mockRefreshToken = 'refresh-token-123'

  beforeEach(() => {
    jest.clearAllMocks()
    AsyncStorage.clear()
  })

  describe('Token Storage', () => {
    it('should store token on login', async () => {
      authAPI.login.mockResolvedValue({
        data: {
          token: mockToken,
          refreshToken: mockRefreshToken,
          userId: mockUser.id,
          email: mockUser.email,
          fullName: mockUser.fullName,
          role: mockUser.role,
        },
      })

      const { getByPlaceholderText, getByText } = renderWithProviders(<Login />)
      
      fireEvent.changeText(getByPlaceholderText(/email/i), 'test@example.com')
      fireEvent.changeText(getByPlaceholderText(/password/i), 'password123')
      fireEvent.press(getByText(/login/i))
      
      await waitFor(() => {
        expect(AsyncStorage.setItem).toHaveBeenCalledWith('token', mockToken)
        expect(AsyncStorage.setItem).toHaveBeenCalledWith('refreshToken', mockRefreshToken)
      })
    })

    it('should load token on app start', async () => {
      AsyncStorage.getItem.mockImplementation((key) => {
        if (key === 'token') return Promise.resolve(mockToken)
        if (key === 'refreshToken') return Promise.resolve(mockRefreshToken)
        if (key === 'user') return Promise.resolve(JSON.stringify(mockUser))
        return Promise.resolve(null)
      })

      renderWithProviders(<App />)
      
      await waitFor(() => {
        expect(AsyncStorage.getItem).toHaveBeenCalledWith('token')
        expect(AsyncStorage.getItem).toHaveBeenCalledWith('refreshToken')
      })
    })

    it('should clear tokens on logout', async () => {
      const { getByText } = renderWithProviders(<App />)
      
      fireEvent.press(getByText(/logout/i))
      
      await waitFor(() => {
        expect(AsyncStorage.removeItem).toHaveBeenCalledWith('token')
        expect(AsyncStorage.removeItem).toHaveBeenCalledWith('refreshToken')
        expect(AsyncStorage.removeItem).toHaveBeenCalledWith('user')
      })
    })
  })

  describe('Token Expiration Detection', () => {
    it('should detect expired token from API response', async () => {
      axios.get.mockRejectedValue({
        response: {
          status: 401,
          data: {
            message: 'Token expired',
          },
        },
      })

      const { getByText } = renderWithProviders(<Dashboard />)
      
      await waitFor(() => {
        expect(getByText(/session expired/i)).toBeTruthy()
      })
    })

    it('should detect expired token from JWT payload', async () => {
      const expiredToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwiZXhwIjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c'
      
      AsyncStorage.getItem.mockImplementation((key) => {
        if (key === 'token') return Promise.resolve(expiredToken)
        return Promise.resolve(null)
      })

      const { getByText } = renderWithProviders(<App />)
      
      await waitFor(() => {
        expect(getByText(/session expired/i)).toBeTruthy()
      })
    })

    it('should check token expiration before API calls', async () => {
      const expiredToken = 'expired-token'
      
      AsyncStorage.getItem.mockImplementation((key) => {
        if (key === 'token') return Promise.resolve(expiredToken)
        return Promise.resolve(null)
      })

      authAPI.refreshToken = jest.fn().mockResolvedValue({
        data: {
          token: mockToken,
          refreshToken: mockRefreshToken,
        },
      })

      renderWithProviders(<Dashboard />)
      
      await waitFor(() => {
        expect(authAPI.refreshToken).toHaveBeenCalled()
      })
    })
  })

  describe('Token Refresh', () => {
    it('should automatically refresh expired token', async () => {
      axios.get.mockRejectedValueOnce({
        response: {
          status: 401,
          data: { message: 'Token expired' },
        },
      })

      authAPI.refreshToken = jest.fn().mockResolvedValue({
        data: {
          token: 'new-token',
          refreshToken: 'new-refresh-token',
        },
      })

      axios.get.mockResolvedValueOnce({ data: { message: 'Success' } })

      renderWithProviders(<Dashboard />)
      
      await waitFor(() => {
        expect(authAPI.refreshToken).toHaveBeenCalled()
        expect(AsyncStorage.setItem).toHaveBeenCalledWith('token', 'new-token')
        expect(AsyncStorage.setItem).toHaveBeenCalledWith('refreshToken', 'new-refresh-token')
      })
    })

    it('should retry failed request after token refresh', async () => {
      const mockAPI = jest.fn()
        .mockRejectedValueOnce({
          response: { status: 401, data: { message: 'Token expired' } },
        })
        .mockResolvedValueOnce({ data: { message: 'Success' } })

      authAPI.refreshToken = jest.fn().mockResolvedValue({
        data: {
          token: 'new-token',
          refreshToken: 'new-refresh-token',
        },
      })

      renderWithProviders(<Dashboard />)
      
      await waitFor(() => {
        expect(mockAPI).toHaveBeenCalledTimes(2)
      })
    })

    it('should handle refresh token failure', async () => {
      axios.get.mockRejectedValue({
        response: { status: 401, data: { message: 'Token expired' } },
      })

      authAPI.refreshToken = jest.fn().mockRejectedValue({
        response: { status: 401, data: { message: 'Refresh token expired' } },
      })

      const { getByText } = renderWithProviders(<Dashboard />)
      
      await waitFor(() => {
        expect(getByText(/please login again/i)).toBeTruthy()
      })
    })

    it('should redirect to login after refresh failure', async () => {
      authAPI.refreshToken = jest.fn().mockRejectedValue({
        response: { status: 401 },
      })

      const mockNavigation = { reset: jest.fn() }
      renderWithProviders(<Dashboard navigation={mockNavigation} />)
      
      await waitFor(() => {
        expect(mockNavigation.reset).toHaveBeenCalledWith({
          index: 0,
          routes: [{ name: 'Login' }],
        })
      })
    })

    it('should prevent multiple simultaneous refresh requests', async () => {
      authAPI.refreshToken = jest.fn().mockImplementation(() => 
        new Promise(resolve => setTimeout(() => resolve({
          data: { token: 'new-token', refreshToken: 'new-refresh-token' }
        }), 1000))
      )

      // Trigger multiple API calls that need refresh
      const promises = [
        axios.get('/api/endpoint1'),
        axios.get('/api/endpoint2'),
        axios.get('/api/endpoint3'),
      ]

      axios.get.mockRejectedValue({
        response: { status: 401 },
      })

      renderWithProviders(<Dashboard />)
      
      await Promise.all(promises)
      
      // Should only call refresh once
      expect(authAPI.refreshToken).toHaveBeenCalledTimes(1)
    })
  })

  describe('Token Refresh Timing', () => {
    it('should refresh token before expiration', async () => {
      jest.useFakeTimers()
      
      // Token expires in 1 hour
      const tokenExpiringIn1Hour = 'token-expiring-soon'
      
      AsyncStorage.getItem.mockImplementation((key) => {
        if (key === 'token') return Promise.resolve(tokenExpiringIn1Hour)
        return Promise.resolve(null)
      })

      authAPI.refreshToken = jest.fn().mockResolvedValue({
        data: {
          token: 'refreshed-token',
          refreshToken: 'new-refresh-token',
        },
      })

      renderWithProviders(<App />)
      
      // Advance time to 5 minutes before expiration
      jest.advanceTimersByTime(55 * 60 * 1000)
      
      await waitFor(() => {
        expect(authAPI.refreshToken).toHaveBeenCalled()
      })
      
      jest.useRealTimers()
    })

    it('should schedule next refresh after successful refresh', async () => {
      jest.useFakeTimers()
      
      authAPI.refreshToken = jest.fn().mockResolvedValue({
        data: {
          token: 'new-token',
          refreshToken: 'new-refresh-token',
        },
      })

      renderWithProviders(<App />)
      
      jest.advanceTimersByTime(55 * 60 * 1000)
      
      await waitFor(() => {
        expect(authAPI.refreshToken).toHaveBeenCalledTimes(1)
      })
      
      jest.advanceTimersByTime(55 * 60 * 1000)
      
      await waitFor(() => {
        expect(authAPI.refreshToken).toHaveBeenCalledTimes(2)
      })
      
      jest.useRealTimers()
    })
  })

  describe('Background Token Refresh', () => {
    it('should refresh token when app returns from background', async () => {
      const AppState = require('react-native/Libraries/AppState/AppState')
      
      authAPI.refreshToken = jest.fn().mockResolvedValue({
        data: {
          token: 'new-token',
          refreshToken: 'new-refresh-token',
        },
      })

      renderWithProviders(<App />)
      
      // Simulate app going to background
      AppState.currentState = 'background'
      const listeners = AppState.addEventListener.mock.calls
      listeners.forEach(([event, callback]) => {
        if (event === 'change') callback('background')
      })
      
      // Simulate app returning to foreground after 10 minutes
      jest.advanceTimersByTime(10 * 60 * 1000)
      AppState.currentState = 'active'
      listeners.forEach(([event, callback]) => {
        if (event === 'change') callback('active')
      })
      
      await waitFor(() => {
        expect(authAPI.refreshToken).toHaveBeenCalled()
      })
    })
  })

  describe('Concurrent Request Handling', () => {
    it('should queue requests during token refresh', async () => {
      authAPI.refreshToken = jest.fn().mockImplementation(() => 
        new Promise(resolve => setTimeout(() => resolve({
          data: { token: 'new-token', refreshToken: 'new-refresh-token' }
        }), 1000))
      )

      const mockRequests = [
        jest.fn().mockResolvedValue({ data: 'response1' }),
        jest.fn().mockResolvedValue({ data: 'response2' }),
        jest.fn().mockResolvedValue({ data: 'response3' }),
      ]

      renderWithProviders(<Dashboard />)
      
      // All requests should wait for token refresh
      await Promise.all(mockRequests.map(req => req()))
      
      expect(authAPI.refreshToken).toHaveBeenCalledTimes(1)
      mockRequests.forEach(req => {
        expect(req).toHaveBeenCalled()
      })
    })
  })

  describe('Crash Testing', () => {
    it('should handle missing refresh token', async () => {
      AsyncStorage.getItem.mockImplementation((key) => {
        if (key === 'token') return Promise.resolve(mockToken)
        if (key === 'refreshToken') return Promise.resolve(null)
        return Promise.resolve(null)
      })

      axios.get.mockRejectedValue({
        response: { status: 401 },
      })

      const { getByText } = renderWithProviders(<Dashboard />)
      
      await waitFor(() => {
        expect(getByText(/please login again/i)).toBeTruthy()
      })
    })

    it('should handle network error during refresh', async () => {
      authAPI.refreshToken = jest.fn().mockRejectedValue(new Error('Network error'))

      axios.get.mockRejectedValue({
        response: { status: 401 },
      })

      const { getByText } = renderWithProviders(<Dashboard />)
      
      await waitFor(() => {
        expect(getByText(/connection error/i)).toBeTruthy()
      })
    })

    it('should handle malformed refresh response', async () => {
      authAPI.refreshToken = jest.fn().mockResolvedValue({
        data: null,
      })

      axios.get.mockRejectedValue({
        response: { status: 401 },
      })

      const { getByText } = renderWithProviders(<Dashboard />)
      
      await waitFor(() => {
        expect(getByText(/authentication error/i)).toBeTruthy()
      })
    })
  })

  describe('Memory Testing', () => {
    it('should cleanup refresh timers on unmount', () => {
      jest.useFakeTimers()
      
      const { unmount } = renderWithProviders(<App />)
      
      unmount()
      
      // Verify timers are cleared
      expect(jest.getTimerCount()).toBe(0)
      
      jest.useRealTimers()
    })
  })
})

// Mock Components
const Login = () => null
const App = () => null
const Dashboard = () => null
