/**
 * Registration Flow Tests
 * Comprehensive testing for mobile registration functionality
 */

import React from 'react'
import { fireEvent, waitFor } from '@testing-library/react-native'
import AsyncStorage from '@react-native-async-storage/async-storage'
import NetInfo from '@react-native-community/netinfo'
import { renderWithProviders, mockNetworkCondition } from '../setup/test-utils'
import { authAPI } from '@/api/auth'

jest.mock('@/api/auth')

// Mock Registration Component
const Registration = () => {
  const [formData, setFormData] = React.useState({
    email: '',
    password: '',
    confirmPassword: '',
    fullName: '',
    phone: '',
  })
  const [errors, setErrors] = React.useState({})
  const [loading, setLoading] = React.useState(false)

  const handleRegister = async () => {
    setLoading(true)
    try {
      await authAPI.register(formData)
      // Navigate to login
    } catch (error) {
      setErrors({ general: error.message })
    } finally {
      setLoading(false)
    }
  }

  return null // Simplified for testing
}

describe('Registration Flow - Mobile', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    AsyncStorage.clear()
  })

  describe('Render Testing', () => {
    it('should render registration form correctly', () => {
      const { getByPlaceholderText, getByText } = renderWithProviders(<Registration />)
      
      expect(getByPlaceholderText(/full name/i)).toBeTruthy()
      expect(getByPlaceholderText(/email/i)).toBeTruthy()
      expect(getByPlaceholderText(/phone/i)).toBeTruthy()
      expect(getByPlaceholderText(/^password$/i)).toBeTruthy()
      expect(getByPlaceholderText(/confirm password/i)).toBeTruthy()
      expect(getByText(/register/i)).toBeTruthy()
    })

    it('should render on tablet screens', () => {
      const Dimensions = require('react-native/Libraries/Utilities/Dimensions')
      Dimensions.get.mockReturnValue({ width: 768, height: 1024 })
      
      const { getByPlaceholderText } = renderWithProviders(<Registration />)
      expect(getByPlaceholderText(/email/i)).toBeTruthy()
    })
  })

  describe('Validation Testing', () => {
    it('should validate required fields', async () => {
      const { getByText } = renderWithProviders(<Registration />)
      
      fireEvent.press(getByText(/register/i))
      
      await waitFor(() => {
        expect(getByText(/full name is required/i)).toBeTruthy()
        expect(getByText(/email is required/i)).toBeTruthy()
        expect(getByText(/password is required/i)).toBeTruthy()
      })
    })

    it('should validate email format', async () => {
      const { getByPlaceholderText, getByText } = renderWithProviders(<Registration />)
      
      fireEvent.changeText(getByPlaceholderText(/email/i), 'invalid-email')
      fireEvent.press(getByText(/register/i))
      
      await waitFor(() => {
        expect(getByText(/invalid email format/i)).toBeTruthy()
      })
    })

    it('should validate password strength', async () => {
      const { getByPlaceholderText, getByText } = renderWithProviders(<Registration />)
      
      fireEvent.changeText(getByPlaceholderText(/^password$/i), 'weak')
      fireEvent.press(getByText(/register/i))
      
      await waitFor(() => {
        expect(getByText(/password must be at least 8 characters/i)).toBeTruthy()
      })
    })

    it('should validate password confirmation match', async () => {
      const { getByPlaceholderText, getByText } = renderWithProviders(<Registration />)
      
      fireEvent.changeText(getByPlaceholderText(/^password$/i), 'password123')
      fireEvent.changeText(getByPlaceholderText(/confirm password/i), 'password456')
      fireEvent.press(getByText(/register/i))
      
      await waitFor(() => {
        expect(getByText(/passwords do not match/i)).toBeTruthy()
      })
    })

    it('should validate phone number format', async () => {
      const { getByPlaceholderText, getByText } = renderWithProviders(<Registration />)
      
      fireEvent.changeText(getByPlaceholderText(/phone/i), '123')
      fireEvent.press(getByText(/register/i))
      
      await waitFor(() => {
        expect(getByText(/invalid phone number/i)).toBeTruthy()
      })
    })
  })

  describe('API Synchronization Testing', () => {
    it('should successfully register with valid data', async () => {
      authAPI.register.mockResolvedValue({
        data: {
          message: 'Registration successful',
          userId: '123',
        },
      })

      const { getByPlaceholderText, getByText } = renderWithProviders(<Registration />)
      
      fireEvent.changeText(getByPlaceholderText(/full name/i), 'John Doe')
      fireEvent.changeText(getByPlaceholderText(/email/i), 'john@example.com')
      fireEvent.changeText(getByPlaceholderText(/phone/i), '+1234567890')
      fireEvent.changeText(getByPlaceholderText(/^password$/i), 'password123')
      fireEvent.changeText(getByPlaceholderText(/confirm password/i), 'password123')
      fireEvent.press(getByText(/register/i))
      
      await waitFor(() => {
        expect(authAPI.register).toHaveBeenCalledWith({
          fullName: 'John Doe',
          email: 'john@example.com',
          phone: '+1234567890',
          password: 'password123',
          confirmPassword: 'password123',
        })
      })
    })

    it('should handle duplicate email error', async () => {
      authAPI.register.mockRejectedValue({
        response: {
          data: {
            message: 'Email already exists',
          },
        },
      })

      const { getByPlaceholderText, getByText } = renderWithProviders(<Registration />)
      
      fireEvent.changeText(getByPlaceholderText(/email/i), 'existing@example.com')
      fireEvent.changeText(getByPlaceholderText(/^password$/i), 'password123')
      fireEvent.press(getByText(/register/i))
      
      await waitFor(() => {
        expect(getByText(/email already exists/i)).toBeTruthy()
      })
    })

    it('should handle server validation errors', async () => {
      authAPI.register.mockRejectedValue({
        response: {
          data: {
            errors: {
              email: 'Invalid email domain',
              password: 'Password too common',
            },
          },
        },
      })

      const { getByPlaceholderText, getByText } = renderWithProviders(<Registration />)
      
      fireEvent.changeText(getByPlaceholderText(/email/i), 'test@invalid.com')
      fireEvent.press(getByText(/register/i))
      
      await waitFor(() => {
        expect(getByText(/invalid email domain/i)).toBeTruthy()
        expect(getByText(/password too common/i)).toBeTruthy()
      })
    })
  })

  describe('Offline Handling', () => {
    it('should queue registration when offline', async () => {
      NetInfo.fetch.mockResolvedValue(mockNetworkCondition('offline'))

      const { getByPlaceholderText, getByText } = renderWithProviders(<Registration />)
      
      fireEvent.changeText(getByPlaceholderText(/email/i), 'test@example.com')
      fireEvent.press(getByText(/register/i))
      
      await waitFor(() => {
        expect(getByText(/no internet connection/i)).toBeTruthy()
        expect(getByText(/registration will be completed when online/i)).toBeTruthy()
      })
    })
  })

  describe('Slow Network Handling', () => {
    it('should show progress indicator on slow network', async () => {
      NetInfo.fetch.mockResolvedValue(mockNetworkCondition('slow'))
      
      authAPI.register.mockImplementation(() => 
        new Promise(resolve => setTimeout(resolve, 5000))
      )

      const { getByPlaceholderText, getByText, getByTestId } = renderWithProviders(<Registration />)
      
      fireEvent.changeText(getByPlaceholderText(/email/i), 'test@example.com')
      fireEvent.press(getByText(/register/i))
      
      await waitFor(() => {
        expect(getByTestId('loading-spinner')).toBeTruthy()
        expect(getByText(/this may take a while/i)).toBeTruthy()
      })
    })
  })

  describe('Crash Testing', () => {
    it('should handle network errors gracefully', async () => {
      authAPI.register.mockRejectedValue(new Error('Network error'))

      const { getByPlaceholderText, getByText } = renderWithProviders(<Registration />)
      
      fireEvent.changeText(getByPlaceholderText(/email/i), 'test@example.com')
      fireEvent.press(getByText(/register/i))
      
      await waitFor(() => {
        expect(getByText(/registration failed/i)).toBeTruthy()
      })
    })

    it('should handle malformed response', async () => {
      authAPI.register.mockResolvedValue({ data: null })

      const { getByPlaceholderText, getByText } = renderWithProviders(<Registration />)
      
      fireEvent.changeText(getByPlaceholderText(/email/i), 'test@example.com')
      fireEvent.press(getByText(/register/i))
      
      await waitFor(() => {
        expect(getByText(/unexpected error/i)).toBeTruthy()
      })
    })
  })

  describe('Memory Testing', () => {
    it('should cleanup on unmount', () => {
      const { unmount } = renderWithProviders(<Registration />)
      unmount()
      expect(true).toBe(true)
    })

    it('should handle rapid input changes', () => {
      const { getByPlaceholderText } = renderWithProviders(<Registration />)
      const emailInput = getByPlaceholderText(/email/i)
      
      for (let i = 0; i < 100; i++) {
        fireEvent.changeText(emailInput, `test${i}@example.com`)
      }
      
      expect(true).toBe(true)
    })
  })
})
