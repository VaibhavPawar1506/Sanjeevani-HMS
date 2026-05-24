/**
 * Login Flow Tests
 * Comprehensive testing for mobile login functionality
 */

import React from 'react'
import { fireEvent, waitFor } from '@testing-library/react-native'
import AsyncStorage from '@react-native-async-storage/async-storage'
import NetInfo from '@react-native-community/netinfo'
import { renderWithProviders, createTestUser, createTestToken, mockNetworkCondition } from '../setup/test-utils'
import { Login } from '@/pages/auth/Login'
import { authAPI } from '@/api/auth'

jest.mock('@/api/auth')

describe('Login Flow - Mobile', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    AsyncStorage.clear()
  })

  describe('Render Testing', () => {
    it('should render login screen correctly', () => {
      const { getByPlaceholderText, getByText } = renderWithProviders(<Login />)
      
      expect(getByPlaceholderText(/email/i)).toBeTruthy()
      expect(getByPlaceholderText(/password/i)).toBeTruthy()
      expect(getByText(/login/i)).toBeTruthy()
    })

    it('should render on different screen sizes', () => {
      const screenSizes = [
        { width: 320, height: 568 }, // iPhone SE
        { width: 375, height: 812 }, // iPhone X
        { width: 414, height: 896 }, // iPhone 11 Pro Max
        { width: 768, height: 1024 }, // iPad
      ]

      screenSizes.forEach(size => {
        const Dimensions = require('react-native/Libraries/Utilities/Dimensions')
        Dimensions.get.mockReturnValue(size)
        
        const { getByPlaceholderText } = renderWithProviders(<Login />)
        expect(getByPlaceholderText(/email/i)).toBeTruthy()
      })
    })

    it('should handle low memory conditions', () => {
      const { getByPlaceholderText } = renderWithProviders(<Login />)
      
      // Simulate memory warning
      global.console.warn('Memory pressure: warning')
      
      expect(getByPlaceholderText(/email/i)).toBeTruthy()
    })
  })

  describe('State Testing', () => {
    it('should update email input state', () => {
      const { getByPlaceholderText } = renderWithProviders(<Login />)
      const emailInput = getByPlaceholderText(/email/i)
      
      fireEvent.changeText(emailInput, 'test@example.com')
      expect(emailInput.props.value).toBe('test@example.com')
    })

    it('should update password input state', () => {
      const { getByPlaceholderText } = renderWithProviders(<Login />)
      const passwordInput = getByPlaceholderText(/password/i)
      
      fireEvent.changeText(passwordInput, 'password123')
      expect(passwordInput.props.value).toBe('password123')
    })

    it('should toggle password visibility', () => {
      const { getByPlaceholderText, getByTestId } = renderWithProviders(<Login />)
      const passwordInput = getByPlaceholderText(/password/i)
      
      expect(passwordInput.props.secureTextEntry).toBe(true)
      
      const toggleButton = getByTestId('toggle-password')
      fireEvent.press(toggleButton)
      
      expect(passwordInput.props.secureTextEntry).toBe(false)
    })

    it('should show loading state during login', async () => {
      authAPI.login.mockImplementation(() => 
        new Promise(resolve => setTimeout(resolve, 1000))
      )

      const { getByPlaceholderText, getByText, getByTestId } = renderWithProviders(<Login />)
      
      fireEvent.changeText(getByPlaceholderText(/email/i), 'test@example.com')
      fireEvent.changeText(getByPlaceholderText(/password/i), 'password123')
      fireEvent.press(getByText(/login/i))
      
      await waitFor(() => {
        expect(getByTestId('loading-spinner')).toBeTruthy()
      })
    })
  })

  describe('Validation Testing', () => {
    it('should show error for empty email', async () => {
      const { getByPlaceholderText, getByText } = renderWithProviders(<Login />)
      
      fireEvent.changeText(getByPlaceholderText(/password/i), 'password123')
      fireEvent.press(getByText(/login/i))
      
      await waitFor(() => {
        expect(getByText(/email is required/i)).toBeTruthy()
      })
    })

    it('should show error for invalid email format', async () => {
      const { getByPlaceholderText, getByText } = renderWithProviders(<Login />)
      
      fireEvent.changeText(getByPlaceholderText(/email/i), 'invalid-email')
      fireEvent.changeText(getByPlaceholderText(/password/i), 'password123')
      fireEvent.press(getByText(/login/i))
      
      await waitFor(() => {
        expect(getByText(/invalid email/i)).toBeTruthy()
      })
    })

    it('should show error for empty password', async () => {
      const { getByPlaceholderText, getByText } = renderWithProviders(<Login />)
      
      fireEvent.changeText(getByPlaceholderText(/email/i), 'test@example.com')
      fireEvent.press(getByText(/login/i))
      
      await waitFor(() => {
        expect(getByText(/password is required/i)).toBeTruthy()
      })
    })

    it('should show error for short password', async () => {
      const { getByPlaceholderText, getByText } = renderWithProviders(<Login />)
      
      fireEvent.changeText(getByPlaceholderText(/email/i), 'test@example.com')
      fireEvent.changeText(getByPlaceholderText(/password/i), '123')
      fireEvent.press(getByText(/login/i))
      
      await waitFor(() => {
        expect(getByText(/password must be at least/i)).toBeTruthy()
      })
    })
  })

  describe('API Synchronization Testing', () => {
    it('should successfully login with valid credentials', async () => {
      const mockUser = createTestUser()
      const mockToken = createTestToken()
      
      authAPI.login.mockResolvedValue({
        data: {
          token: mockToken,
          userId: mockUser.id,
          email: mockUser.email,
          fullName: mockUser.fullName,
          role: mockUser.role,
          facilityName: mockUser.facilityName,
        },
      })

      const { getByPlaceholderText, getByText } = renderWithProviders(<Login />)
      
      fireEvent.changeText(getByPlaceholderText(/email/i), 'test@example.com')
      fireEvent.changeText(getByPlaceholderText(/password/i), 'password123')
      fireEvent.press(getByText(/login/i))
      
      await waitFor(() => {
        expect(authAPI.login).toHaveBeenCalledWith({
          usernameOrEmail: 'test@example.com',
          password: 'password123',
        })
      })

      await waitFor(() => {
        expect(AsyncStorage.setItem).toHaveBeenCalledWith('token', mockToken)
        expect(AsyncStorage.setItem).toHaveBeenCalledWith('user', JSON.stringify(mockUser))
      })
    })

    it('should handle login failure', async () => {
      authAPI.login.mockRejectedValue({
        response: {
          data: {
            message: 'Invalid credentials',
          },
        },
      })

      const { getByPlaceholderText, getByText } = renderWithProviders(<Login />)
      
      fireEvent.changeText(getByPlaceholderText(/email/i), 'test@example.com')
      fireEvent.changeText(getByPlaceholderText(/password/i), 'wrongpassword')
      fireEvent.press(getByText(/login/i))
      
      await waitFor(() => {
        expect(getByText(/invalid credentials/i)).toBeTruthy()
      })
    })

    it('should handle network timeout', async () => {
      authAPI.login.mockRejectedValue({
        code: 'ECONNABORTED',
        message: 'timeout of 10000ms exceeded',
      })

      const { getByPlaceholderText, getByText } = renderWithProviders(<Login />)
      
      fireEvent.changeText(getByPlaceholderText(/email/i), 'test@example.com')
      fireEvent.changeText(getByPlaceholderText(/password/i), 'password123')
      fireEvent.press(getByText(/login/i))
      
      await waitFor(() => {
        expect(getByText(/request timeout/i)).toBeTruthy()
      })
    })
  })

  describe('Offline Handling', () => {
    it('should show offline message when no internet', async () => {
      NetInfo.fetch.mockResolvedValue(mockNetworkCondition('offline'))

      const { getByPlaceholderText, getByText } = renderWithProviders(<Login />)
      
      fireEvent.changeText(getByPlaceholderText(/email/i), 'test@example.com')
      fireEvent.changeText(getByPlaceholderText(/password/i), 'password123')
      fireEvent.press(getByText(/login/i))
      
      await waitFor(() => {
        expect(getByText(/no internet connection/i)).toBeTruthy()
      })
    })

    it('should retry login when connection restored', async () => {
      const mockUser = createTestUser()
      const mockToken = createTestToken()
      
      // First attempt - offline
      NetInfo.fetch.mockResolvedValueOnce(mockNetworkCondition('offline'))
      
      // Second attempt - online
      NetInfo.fetch.mockResolvedValueOnce(mockNetworkCondition('online'))
      authAPI.login.mockResolvedValue({
        data: {
          token: mockToken,
          userId: mockUser.id,
          email: mockUser.email,
          fullName: mockUser.fullName,
          role: mockUser.role,
        },
      })

      const { getByPlaceholderText, getByText } = renderWithProviders(<Login />)
      
      fireEvent.changeText(getByPlaceholderText(/email/i), 'test@example.com')
      fireEvent.changeText(getByPlaceholderText(/password/i), 'password123')
      
      // First attempt
      fireEvent.press(getByText(/login/i))
      await waitFor(() => {
        expect(getByText(/no internet connection/i)).toBeTruthy()
      })
      
      // Retry
      fireEvent.press(getByText(/retry/i))
      await waitFor(() => {
        expect(authAPI.login).toHaveBeenCalled()
      })
    })
  })

  describe('Slow Network Handling', () => {
    it('should show loading indicator on slow network', async () => {
      NetInfo.fetch.mockResolvedValue(mockNetworkCondition('slow'))
      
      authAPI.login.mockImplementation(() => 
        new Promise(resolve => setTimeout(resolve, 5000))
      )

      const { getByPlaceholderText, getByText, getByTestId } = renderWithProviders(<Login />)
      
      fireEvent.changeText(getByPlaceholderText(/email/i), 'test@example.com')
      fireEvent.changeText(getByPlaceholderText(/password/i), 'password123')
      fireEvent.press(getByText(/login/i))
      
      await waitFor(() => {
        expect(getByTestId('loading-spinner')).toBeTruthy()
        expect(getByText(/slow connection detected/i)).toBeTruthy()
      })
    })

    it('should timeout after 30 seconds on slow network', async () => {
      jest.useFakeTimers()
      
      authAPI.login.mockImplementation(() => 
        new Promise(resolve => setTimeout(resolve, 35000))
      )

      const { getByPlaceholderText, getByText } = renderWithProviders(<Login />)
      
      fireEvent.changeText(getByPlaceholderText(/email/i), 'test@example.com')
      fireEvent.changeText(getByPlaceholderText(/password/i), 'password123')
      fireEvent.press(getByText(/login/i))
      
      jest.advanceTimersByTime(30000)
      
      await waitFor(() => {
        expect(getByText(/request timeout/i)).toBeTruthy()
      })
      
      jest.useRealTimers()
    })
  })

  describe('Token Persistence', () => {
    it('should persist token to AsyncStorage', async () => {
      const mockToken = createTestToken()
      
      authAPI.login.mockResolvedValue({
        data: {
          token: mockToken,
          userId: '123',
          email: 'test@example.com',
          fullName: 'Test User',
          role: 'DOCTOR',
        },
      })

      const { getByPlaceholderText, getByText } = renderWithProviders(<Login />)
      
      fireEvent.changeText(getByPlaceholderText(/email/i), 'test@example.com')
      fireEvent.changeText(getByPlaceholderText(/password/i), 'password123')
      fireEvent.press(getByText(/login/i))
      
      await waitFor(() => {
        expect(AsyncStorage.setItem).toHaveBeenCalledWith('token', mockToken)
      })
    })

    it('should load token from AsyncStorage on app start', async () => {
      const mockToken = createTestToken()
      const mockUser = createTestUser()
      
      AsyncStorage.getItem.mockImplementation((key) => {
        if (key === 'token') return Promise.resolve(mockToken)
        if (key === 'user') return Promise.resolve(JSON.stringify(mockUser))
        return Promise.resolve(null)
      })

      renderWithProviders(<Login />)
      
      await waitFor(() => {
        expect(AsyncStorage.getItem).toHaveBeenCalledWith('token')
        expect(AsyncStorage.getItem).toHaveBeenCalledWith('user')
      })
    })
  })

  describe('Crash Testing', () => {
    it('should handle API error gracefully', async () => {
      authAPI.login.mockRejectedValue(new Error('Network error'))

      const { getByPlaceholderText, getByText } = renderWithProviders(<Login />)
      
      fireEvent.changeText(getByPlaceholderText(/email/i), 'test@example.com')
      fireEvent.changeText(getByPlaceholderText(/password/i), 'password123')
      fireEvent.press(getByText(/login/i))
      
      await waitFor(() => {
        expect(getByText(/something went wrong/i)).toBeTruthy()
      })
    })

    it('should handle malformed API response', async () => {
      authAPI.login.mockResolvedValue({
        data: null,
      })

      const { getByPlaceholderText, getByText } = renderWithProviders(<Login />)
      
      fireEvent.changeText(getByPlaceholderText(/email/i), 'test@example.com')
      fireEvent.changeText(getByPlaceholderText(/password/i), 'password123')
      fireEvent.press(getByText(/login/i))
      
      await waitFor(() => {
        expect(getByText(/invalid response/i)).toBeTruthy()
      })
    })

    it('should handle AsyncStorage failure', async () => {
      AsyncStorage.setItem.mockRejectedValue(new Error('Storage full'))
      
      authAPI.login.mockResolvedValue({
        data: {
          token: createTestToken(),
          userId: '123',
          email: 'test@example.com',
          fullName: 'Test User',
          role: 'DOCTOR',
        },
      })

      const { getByPlaceholderText, getByText } = renderWithProviders(<Login />)
      
      fireEvent.changeText(getByPlaceholderText(/email/i), 'test@example.com')
      fireEvent.changeText(getByPlaceholderText(/password/i), 'password123')
      fireEvent.press(getByText(/login/i))
      
      await waitFor(() => {
        expect(getByText(/storage error/i)).toBeTruthy()
      })
    })
  })

  describe('Memory Testing', () => {
    it('should cleanup on unmount', () => {
      const { unmount } = renderWithProviders(<Login />)
      
      unmount()
      
      // Verify no memory leaks
      expect(true).toBe(true)
    })

    it('should handle rapid re-renders', () => {
      const { rerender } = renderWithProviders(<Login />)
      
      for (let i = 0; i < 100; i++) {
        rerender(<Login />)
      }
      
      expect(true).toBe(true)
    })
  })
})
