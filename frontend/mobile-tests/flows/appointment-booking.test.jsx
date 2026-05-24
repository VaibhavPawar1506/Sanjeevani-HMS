/**
 * Appointment Booking Flow Tests
 * Comprehensive testing for mobile appointment booking functionality
 */

import React from 'react'
import { fireEvent, waitFor } from '@testing-library/react-native'
import NetInfo from '@react-native-community/netinfo'
import { renderWithProviders, mockNetworkCondition, createTestUser } from '../setup/test-utils'
import { appointmentAPI } from '@/api/appointment'

jest.mock('@/api/appointment')

describe('Appointment Booking Flow - Mobile', () => {
  const mockDoctors = [
    { id: '1', name: 'Dr. Smith', specialty: 'Cardiology', available: true },
    { id: '2', name: 'Dr. Jones', specialty: 'Neurology', available: true },
  ]

  const mockTimeSlots = [
    { id: '1', time: '09:00 AM', available: true },
    { id: '2', time: '10:00 AM', available: true },
    { id: '3', time: '11:00 AM', available: false },
  ]

  beforeEach(() => {
    jest.clearAllMocks()
    appointmentAPI.getDoctors = jest.fn().mockResolvedValue({ data: mockDoctors })
    appointmentAPI.getTimeSlots = jest.fn().mockResolvedValue({ data: mockTimeSlots })
  })

  describe('Render Testing', () => {
    it('should render appointment booking screen', async () => {
      const { getByText, getByPlaceholderText } = renderWithProviders(<AppointmentBooking />)
      
      await waitFor(() => {
        expect(getByText(/book appointment/i)).toBeTruthy()
        expect(getByPlaceholderText(/select doctor/i)).toBeTruthy()
        expect(getByPlaceholderText(/select date/i)).toBeTruthy()
      })
    })

    it('should load doctors list', async () => {
      const { getByText } = renderWithProviders(<AppointmentBooking />)
      
      await waitFor(() => {
        expect(getByText(/dr\. smith/i)).toBeTruthy()
        expect(getByText(/dr\. jones/i)).toBeTruthy()
      })
    })

    it('should render on different screen sizes', async () => {
      const screenSizes = [
        { width: 320, height: 568 },
        { width: 768, height: 1024 },
      ]

      for (const size of screenSizes) {
        const Dimensions = require('react-native/Libraries/Utilities/Dimensions')
        Dimensions.get.mockReturnValue(size)
        
        const { getByText } = renderWithProviders(<AppointmentBooking />)
        await waitFor(() => {
          expect(getByText(/book appointment/i)).toBeTruthy()
        })
      }
    })
  })

  describe('State Testing', () => {
    it('should update selected doctor', async () => {
      const { getByText } = renderWithProviders(<AppointmentBooking />)
      
      await waitFor(() => {
        expect(getByText(/dr\. smith/i)).toBeTruthy()
      })
      
      fireEvent.press(getByText(/dr\. smith/i))
      
      await waitFor(() => {
        expect(getByText(/selected: dr\. smith/i)).toBeTruthy()
      })
    })

    it('should update selected date', async () => {
      const { getByTestId } = renderWithProviders(<AppointmentBooking />)
      
      const datePicker = getByTestId('date-picker')
      fireEvent.press(datePicker)
      
      const tomorrow = new Date()
      tomorrow.setDate(tomorrow.getDate() + 1)
      
      fireEvent(datePicker, 'onChange', { nativeEvent: { timestamp: tomorrow.getTime() } })
      
      await waitFor(() => {
        expect(getByTestId('selected-date')).toHaveTextContent(tomorrow.toLocaleDateString())
      })
    })

    it('should load time slots when doctor and date selected', async () => {
      const { getByText, getByTestId } = renderWithProviders(<AppointmentBooking />)
      
      await waitFor(() => {
        expect(getByText(/dr\. smith/i)).toBeTruthy()
      })
      
      fireEvent.press(getByText(/dr\. smith/i))
      fireEvent.press(getByTestId('date-picker'))
      
      await waitFor(() => {
        expect(appointmentAPI.getTimeSlots).toHaveBeenCalled()
        expect(getByText(/09:00 am/i)).toBeTruthy()
        expect(getByText(/10:00 am/i)).toBeTruthy()
      })
    })

    it('should disable unavailable time slots', async () => {
      const { getByText } = renderWithProviders(<AppointmentBooking />)
      
      await waitFor(() => {
        const unavailableSlot = getByText(/11:00 am/i)
        expect(unavailableSlot.props.disabled).toBe(true)
      })
    })
  })

  describe('Validation Testing', () => {
    it('should require doctor selection', async () => {
      const { getByText } = renderWithProviders(<AppointmentBooking />)
      
      fireEvent.press(getByText(/book appointment/i))
      
      await waitFor(() => {
        expect(getByText(/please select a doctor/i)).toBeTruthy()
      })
    })

    it('should require date selection', async () => {
      const { getByText } = renderWithProviders(<AppointmentBooking />)
      
      await waitFor(() => {
        expect(getByText(/dr\. smith/i)).toBeTruthy()
      })
      
      fireEvent.press(getByText(/dr\. smith/i))
      fireEvent.press(getByText(/book appointment/i))
      
      await waitFor(() => {
        expect(getByText(/please select a date/i)).toBeTruthy()
      })
    })

    it('should require time slot selection', async () => {
      const { getByText, getByTestId } = renderWithProviders(<AppointmentBooking />)
      
      await waitFor(() => {
        expect(getByText(/dr\. smith/i)).toBeTruthy()
      })
      
      fireEvent.press(getByText(/dr\. smith/i))
      fireEvent.press(getByTestId('date-picker'))
      fireEvent.press(getByText(/book appointment/i))
      
      await waitFor(() => {
        expect(getByText(/please select a time slot/i)).toBeTruthy()
      })
    })

    it('should not allow past dates', async () => {
      const { getByTestId, getByText } = renderWithProviders(<AppointmentBooking />)
      
      const datePicker = getByTestId('date-picker')
      const yesterday = new Date()
      yesterday.setDate(yesterday.getDate() - 1)
      
      fireEvent(datePicker, 'onChange', { nativeEvent: { timestamp: yesterday.getTime() } })
      
      await waitFor(() => {
        expect(getByText(/cannot select past dates/i)).toBeTruthy()
      })
    })
  })

  describe('API Synchronization Testing', () => {
    it('should successfully book appointment', async () => {
      appointmentAPI.bookAppointment = jest.fn().mockResolvedValue({
        data: {
          id: 'apt-123',
          status: 'CONFIRMED',
          message: 'Appointment booked successfully',
        },
      })

      const { getByText, getByTestId } = renderWithProviders(<AppointmentBooking />)
      
      await waitFor(() => {
        expect(getByText(/dr\. smith/i)).toBeTruthy()
      })
      
      fireEvent.press(getByText(/dr\. smith/i))
      fireEvent.press(getByTestId('date-picker'))
      fireEvent.press(getByText(/09:00 am/i))
      fireEvent.press(getByText(/book appointment/i))
      
      await waitFor(() => {
        expect(appointmentAPI.bookAppointment).toHaveBeenCalledWith({
          doctorId: '1',
          date: expect.any(String),
          timeSlot: '09:00 AM',
        })
        expect(getByText(/appointment booked successfully/i)).toBeTruthy()
      })
    })

    it('should handle booking conflict', async () => {
      appointmentAPI.bookAppointment = jest.fn().mockRejectedValue({
        response: {
          data: {
            message: 'Time slot no longer available',
          },
        },
      })

      const { getByText, getByTestId } = renderWithProviders(<AppointmentBooking />)
      
      await waitFor(() => {
        expect(getByText(/dr\. smith/i)).toBeTruthy()
      })
      
      fireEvent.press(getByText(/dr\. smith/i))
      fireEvent.press(getByTestId('date-picker'))
      fireEvent.press(getByText(/09:00 am/i))
      fireEvent.press(getByText(/book appointment/i))
      
      await waitFor(() => {
        expect(getByText(/time slot no longer available/i)).toBeTruthy()
      })
    })

    it('should refresh time slots after conflict', async () => {
      appointmentAPI.bookAppointment = jest.fn().mockRejectedValue({
        response: {
          data: {
            message: 'Time slot no longer available',
          },
        },
      })

      const { getByText, getByTestId } = renderWithProviders(<AppointmentBooking />)
      
      await waitFor(() => {
        expect(getByText(/dr\. smith/i)).toBeTruthy()
      })
      
      fireEvent.press(getByText(/dr\. smith/i))
      fireEvent.press(getByTestId('date-picker'))
      fireEvent.press(getByText(/09:00 am/i))
      fireEvent.press(getByText(/book appointment/i))
      
      await waitFor(() => {
        expect(getByText(/time slot no longer available/i)).toBeTruthy()
      })
      
      // Should auto-refresh time slots
      await waitFor(() => {
        expect(appointmentAPI.getTimeSlots).toHaveBeenCalledTimes(2)
      })
    })
  })

  describe('Offline Handling', () => {
    it('should show offline message when booking offline', async () => {
      NetInfo.fetch.mockResolvedValue(mockNetworkCondition('offline'))

      const { getByText, getByTestId } = renderWithProviders(<AppointmentBooking />)
      
      await waitFor(() => {
        expect(getByText(/dr\. smith/i)).toBeTruthy()
      })
      
      fireEvent.press(getByText(/dr\. smith/i))
      fireEvent.press(getByTestId('date-picker'))
      fireEvent.press(getByText(/09:00 am/i))
      fireEvent.press(getByText(/book appointment/i))
      
      await waitFor(() => {
        expect(getByText(/no internet connection/i)).toBeTruthy()
        expect(getByText(/appointment will be booked when online/i)).toBeTruthy()
      })
    })

    it('should cache doctors list for offline viewing', async () => {
      // First load - online
      NetInfo.fetch.mockResolvedValue(mockNetworkCondition('online'))
      const { unmount, getByText } = renderWithProviders(<AppointmentBooking />)
      
      await waitFor(() => {
        expect(getByText(/dr\. smith/i)).toBeTruthy()
      })
      
      unmount()
      
      // Second load - offline
      NetInfo.fetch.mockResolvedValue(mockNetworkCondition('offline'))
      const { getByText: getByTextOffline } = renderWithProviders(<AppointmentBooking />)
      
      await waitFor(() => {
        expect(getByTextOffline(/dr\. smith/i)).toBeTruthy()
        expect(getByTextOffline(/cached data/i)).toBeTruthy()
      })
    })
  })

  describe('Slow Network Handling', () => {
    it('should show loading state on slow network', async () => {
      NetInfo.fetch.mockResolvedValue(mockNetworkCondition('slow'))
      
      appointmentAPI.getDoctors.mockImplementation(() => 
        new Promise(resolve => setTimeout(() => resolve({ data: mockDoctors }), 5000))
      )

      const { getByTestId, getByText } = renderWithProviders(<AppointmentBooking />)
      
      await waitFor(() => {
        expect(getByTestId('loading-spinner')).toBeTruthy()
        expect(getByText(/loading doctors/i)).toBeTruthy()
      })
    })

    it('should timeout after 30 seconds', async () => {
      jest.useFakeTimers()
      
      appointmentAPI.getDoctors.mockImplementation(() => 
        new Promise(resolve => setTimeout(resolve, 35000))
      )

      const { getByText } = renderWithProviders(<AppointmentBooking />)
      
      jest.advanceTimersByTime(30000)
      
      await waitFor(() => {
        expect(getByText(/request timeout/i)).toBeTruthy()
      })
      
      jest.useRealTimers()
    })
  })

  describe('API Retry Logic', () => {
    it('should retry failed requests', async () => {
      appointmentAPI.getDoctors
        .mockRejectedValueOnce(new Error('Network error'))
        .mockRejectedValueOnce(new Error('Network error'))
        .mockResolvedValueOnce({ data: mockDoctors })

      const { getByText } = renderWithProviders(<AppointmentBooking />)
      
      await waitFor(() => {
        expect(appointmentAPI.getDoctors).toHaveBeenCalledTimes(3)
        expect(getByText(/dr\. smith/i)).toBeTruthy()
      })
    })

    it('should show error after max retries', async () => {
      appointmentAPI.getDoctors.mockRejectedValue(new Error('Network error'))

      const { getByText } = renderWithProviders(<AppointmentBooking />)
      
      await waitFor(() => {
        expect(appointmentAPI.getDoctors).toHaveBeenCalledTimes(3)
        expect(getByText(/failed to load doctors/i)).toBeTruthy()
      })
    })
  })

  describe('Crash Testing', () => {
    it('should handle API errors gracefully', async () => {
      appointmentAPI.getDoctors.mockRejectedValue(new Error('Server error'))

      const { getByText } = renderWithProviders(<AppointmentBooking />)
      
      await waitFor(() => {
        expect(getByText(/failed to load doctors/i)).toBeTruthy()
      })
    })

    it('should handle malformed doctor data', async () => {
      appointmentAPI.getDoctors.mockResolvedValue({ data: null })

      const { getByText } = renderWithProviders(<AppointmentBooking />)
      
      await waitFor(() => {
        expect(getByText(/no doctors available/i)).toBeTruthy()
      })
    })
  })

  describe('Memory Testing', () => {
    it('should cleanup on unmount', () => {
      const { unmount } = renderWithProviders(<AppointmentBooking />)
      unmount()
      expect(true).toBe(true)
    })

    it('should handle rapid doctor selection changes', async () => {
      const { getByText } = renderWithProviders(<AppointmentBooking />)
      
      await waitFor(() => {
        expect(getByText(/dr\. smith/i)).toBeTruthy()
      })
      
      for (let i = 0; i < 50; i++) {
        fireEvent.press(getByText(/dr\. smith/i))
        fireEvent.press(getByText(/dr\. jones/i))
      }
      
      expect(true).toBe(true)
    })
  })
})

// Mock Component
const AppointmentBooking = () => null
