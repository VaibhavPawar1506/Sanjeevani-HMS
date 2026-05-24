/**
 * Notification Handling Tests
 * Comprehensive testing for mobile push notification functionality
 */

import React from 'react'
import { fireEvent, waitFor } from '@testing-library/react-native'
import * as Notifications from 'expo-notifications'
import { AppState, Linking } from 'react-native'
import { renderWithProviders, simulateAppStateChange } from '../setup/test-utils'
import { notificationAPI } from '@/api/notification'

jest.mock('@/api/notification')
jest.mock('expo-notifications')

describe('Notification Handling - Mobile', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('Permission Handling', () => {
    it('should request notification permissions on app start', async () => {
      Notifications.getPermissionsAsync.mockResolvedValue({ status: 'undetermined' })
      Notifications.requestPermissionsAsync.mockResolvedValue({ status: 'granted' })

      renderWithProviders(<App />)
      
      await waitFor(() => {
        expect(Notifications.requestPermissionsAsync).toHaveBeenCalled()
      })
    })

    it('should handle permission denied', async () => {
      Notifications.getPermissionsAsync.mockResolvedValue({ status: 'denied' })

      const { getByText } = renderWithProviders(<App />)
      
      await waitFor(() => {
        expect(getByText(/notifications are disabled/i)).toBeTruthy()
      })
    })

    it('should show settings prompt when permission denied', async () => {
      Notifications.getPermissionsAsync.mockResolvedValue({ status: 'denied' })

      const { getByText } = renderWithProviders(<App />)
      
      await waitFor(() => {
        expect(getByText(/enable in settings/i)).toBeTruthy()
      })
      
      fireEvent.press(getByText(/open settings/i))
      
      expect(Linking.openURL).toHaveBeenCalledWith('app-settings:')
    })
  })

  describe('Foreground Notifications', () => {
    it('should display notification when app is in foreground', async () => {
      const mockNotification = {
        request: {
          content: {
            title: 'New Appointment',
            body: 'You have an appointment at 10:00 AM',
            data: { type: 'appointment', id: '123' },
          },
        },
      }

      const { getByText } = renderWithProviders(<App />)
      
      // Simulate receiving notification
      const listener = Notifications.addNotificationReceivedListener.mock.calls[0][0]
      listener(mockNotification)
      
      await waitFor(() => {
        expect(getByText(/new appointment/i)).toBeTruthy()
        expect(getByText(/you have an appointment at 10:00 am/i)).toBeTruthy()
      })
    })

    it('should auto-dismiss notification after 5 seconds', async () => {
      jest.useFakeTimers()
      
      const mockNotification = {
        request: {
          content: {
            title: 'Test Notification',
            body: 'Test body',
          },
        },
      }

      const { getByText, queryByText } = renderWithProviders(<App />)
      
      const listener = Notifications.addNotificationReceivedListener.mock.calls[0][0]
      listener(mockNotification)
      
      await waitFor(() => {
        expect(getByText(/test notification/i)).toBeTruthy()
      })
      
      jest.advanceTimersByTime(5000)
      
      await waitFor(() => {
        expect(queryByText(/test notification/i)).toBeNull()
      })
      
      jest.useRealTimers()
    })

    it('should allow manual dismissal', async () => {
      const mockNotification = {
        request: {
          content: {
            title: 'Test Notification',
            body: 'Test body',
          },
        },
      }

      const { getByText, queryByText, getByTestId } = renderWithProviders(<App />)
      
      const listener = Notifications.addNotificationReceivedListener.mock.calls[0][0]
      listener(mockNotification)
      
      await waitFor(() => {
        expect(getByText(/test notification/i)).toBeTruthy()
      })
      
      fireEvent.press(getByTestId('dismiss-notification'))
      
      await waitFor(() => {
        expect(queryByText(/test notification/i)).toBeNull()
      })
    })
  })

  describe('Background Notifications', () => {
    it('should handle notification tap when app is in background', async () => {
      const mockResponse = {
        notification: {
          request: {
            content: {
              title: 'New Message',
              body: 'You have a new message',
              data: { type: 'message', id: '456' },
            },
          },
        },
        actionIdentifier: Notifications.DEFAULT_ACTION_IDENTIFIER,
      }

      const mockNavigation = { navigate: jest.fn() }
      const { getByText } = renderWithProviders(<App navigation={mockNavigation} />)
      
      // Simulate app in background
      simulateAppStateChange('background')
      
      // Simulate notification tap
      const listener = Notifications.addNotificationResponseReceivedListener.mock.calls[0][0]
      listener(mockResponse)
      
      await waitFor(() => {
        expect(mockNavigation.navigate).toHaveBeenCalledWith('Messages', { id: '456' })
      })
    })

    it('should queue notifications when app is closed', async () => {
      Linking.getInitialURL.mockResolvedValue('myapp://notification?type=appointment&id=789')

      const mockNavigation = { navigate: jest.fn() }
      renderWithProviders(<App navigation={mockNavigation} />)
      
      await waitFor(() => {
        expect(mockNavigation.navigate).toHaveBeenCalledWith('Appointments', { id: '789' })
      })
    })
  })

  describe('Notification Types', () => {
    it('should handle appointment notifications', async () => {
      const mockNotification = {
        request: {
          content: {
            title: 'Appointment Reminder',
            body: 'Appointment in 1 hour',
            data: { type: 'appointment', id: '123' },
          },
        },
      }

      const mockNavigation = { navigate: jest.fn() }
      renderWithProviders(<App navigation={mockNavigation} />)
      
      const listener = Notifications.addNotificationReceivedListener.mock.calls[0][0]
      listener(mockNotification)
      
      const { getByText } = renderWithProviders(<App />)
      
      await waitFor(() => {
        expect(getByText(/appointment reminder/i)).toBeTruthy()
      })
      
      fireEvent.press(getByText(/appointment reminder/i))
      
      await waitFor(() => {
        expect(mockNavigation.navigate).toHaveBeenCalledWith('Appointments', { id: '123' })
      })
    })

    it('should handle prescription notifications', async () => {
      const mockNotification = {
        request: {
          content: {
            title: 'Prescription Ready',
            body: 'Your prescription is ready for pickup',
            data: { type: 'prescription', id: '456' },
          },
        },
      }

      const mockNavigation = { navigate: jest.fn() }
      renderWithProviders(<App navigation={mockNavigation} />)
      
      const listener = Notifications.addNotificationReceivedListener.mock.calls[0][0]
      listener(mockNotification)
      
      const { getByText } = renderWithProviders(<App />)
      
      await waitFor(() => {
        expect(getByText(/prescription ready/i)).toBeTruthy()
      })
      
      fireEvent.press(getByText(/prescription ready/i))
      
      await waitFor(() => {
        expect(mockNavigation.navigate).toHaveBeenCalledWith('Prescriptions', { id: '456' })
      })
    })

    it('should handle lab result notifications', async () => {
      const mockNotification = {
        request: {
          content: {
            title: 'Lab Results Available',
            body: 'Your lab results are ready',
            data: { type: 'lab_result', id: '789' },
          },
        },
      }

      const mockNavigation = { navigate: jest.fn() }
      renderWithProviders(<App navigation={mockNavigation} />)
      
      const listener = Notifications.addNotificationReceivedListener.mock.calls[0][0]
      listener(mockNotification)
      
      const { getByText } = renderWithProviders(<App />)
      
      await waitFor(() => {
        expect(getByText(/lab results available/i)).toBeTruthy()
      })
      
      fireEvent.press(getByText(/lab results available/i))
      
      await waitFor(() => {
        expect(mockNavigation.navigate).toHaveBeenCalledWith('LabReports', { id: '789' })
      })
    })
  })

  describe('Notification Badge', () => {
    it('should update badge count', async () => {
      notificationAPI.getUnreadCount = jest.fn().mockResolvedValue({ data: { count: 5 } })

      renderWithProviders(<App />)
      
      await waitFor(() => {
        expect(Notifications.setBadgeCountAsync).toHaveBeenCalledWith(5)
      })
    })

    it('should clear badge on notification read', async () => {
      const { getByText } = renderWithProviders(<App />)
      
      fireEvent.press(getByText(/notifications/i))
      
      await waitFor(() => {
        expect(Notifications.setBadgeCountAsync).toHaveBeenCalledWith(0)
      })
    })
  })

  describe('App State Handling', () => {
    it('should refresh notifications when app becomes active', async () => {
      notificationAPI.getNotifications = jest.fn().mockResolvedValue({ data: [] })

      renderWithProviders(<App />)
      
      await waitFor(() => {
        expect(notificationAPI.getNotifications).toHaveBeenCalledTimes(1)
      })
      
      simulateAppStateChange('background')
      simulateAppStateChange('active')
      
      await waitFor(() => {
        expect(notificationAPI.getNotifications).toHaveBeenCalledTimes(2)
      })
    })

    it('should cancel scheduled notifications when app goes to background', async () => {
      renderWithProviders(<App />)
      
      simulateAppStateChange('background')
      
      await waitFor(() => {
        expect(Notifications.cancelAllScheduledNotificationsAsync).toHaveBeenCalled()
      })
    })
  })

  describe('Crash Testing', () => {
    it('should handle notification with missing data', async () => {
      const mockNotification = {
        request: {
          content: {
            title: null,
            body: null,
            data: null,
          },
        },
      }

      const { queryByText } = renderWithProviders(<App />)
      
      const listener = Notifications.addNotificationReceivedListener.mock.calls[0][0]
      listener(mockNotification)
      
      // Should not crash
      expect(queryByText(/null/i)).toBeNull()
    })

    it('should handle malformed notification data', async () => {
      const mockNotification = {
        request: {
          content: {
            title: 'Test',
            body: 'Test',
            data: 'invalid-json',
          },
        },
      }

      renderWithProviders(<App />)
      
      const listener = Notifications.addNotificationReceivedListener.mock.calls[0][0]
      
      // Should not crash
      expect(() => listener(mockNotification)).not.toThrow()
    })
  })

  describe('Memory Testing', () => {
    it('should cleanup notification listeners on unmount', () => {
      const { unmount } = renderWithProviders(<App />)
      
      const removeListener = jest.fn()
      Notifications.addNotificationReceivedListener.mockReturnValue({ remove: removeListener })
      
      unmount()
      
      expect(removeListener).toHaveBeenCalled()
    })

    it('should limit notification history', async () => {
      const manyNotifications = Array.from({ length: 100 }, (_, i) => ({
        id: `${i}`,
        title: `Notification ${i}`,
        body: `Body ${i}`,
      }))

      notificationAPI.getNotifications.mockResolvedValue({ data: manyNotifications })

      const { getAllByTestId } = renderWithProviders(<NotificationList />)
      
      await waitFor(() => {
        const notifications = getAllByTestId('notification-item')
        expect(notifications.length).toBeLessThanOrEqual(50) // Only show last 50
      })
    })
  })
})

// Mock Components
const App = () => null
const NotificationList = () => null
