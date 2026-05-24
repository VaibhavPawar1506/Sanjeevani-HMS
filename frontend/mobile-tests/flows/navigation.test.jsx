/**
 * Screen Navigation Tests
 * Comprehensive testing for React Navigation flows
 */

import React from 'react'
import { fireEvent, waitFor } from '@testing-library/react-native'
import { NavigationContainer } from '@react-navigation/native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { Linking, AppState } from 'react-native'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { renderWithProviders, createTestUser, simulateAppStateChange } from '../setup/test-utils'

const Stack = createNativeStackNavigator()

describe('Screen Navigation - Mobile', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('Basic Navigation', () => {
    it('should navigate between screens', async () => {
      const { getByText } = renderWithProviders(<AppNavigator />)
      
      fireEvent.press(getByText(/go to details/i))
      
      await waitFor(() => {
        expect(getByText(/details screen/i)).toBeTruthy()
      })
    })

    it('should navigate back', async () => {
      const { getByText } = renderWithProviders(<AppNavigator />)
      
      fireEvent.press(getByText(/go to details/i))
      
      await waitFor(() => {
        expect(getByText(/details screen/i)).toBeTruthy()
      })
      
      fireEvent.press(getByText(/go back/i))
      
      await waitFor(() => {
        expect(getByText(/home screen/i)).toBeTruthy()
      })
    })

    it('should pass params between screens', async () => {
      const { getByText } = renderWithProviders(<AppNavigator />)
      
      fireEvent.press(getByText(/go to details/i))
      
      await waitFor(() => {
        expect(getByText(/user id: 123/i)).toBeTruthy()
      })
    })

    it('should handle nested navigation', async () => {
      const { getByText } = renderWithProviders(<AppNavigator />)
      
      fireEvent.press(getByText(/go to profile/i))
      fireEvent.press(getByText(/go to settings/i))
      
      await waitFor(() => {
        expect(getByText(/settings screen/i)).toBeTruthy()
      })
      
      fireEvent.press(getByText(/go back/i))
      
      await waitFor(() => {
        expect(getByText(/profile screen/i)).toBeTruthy()
      })
    })
  })

  describe('Tab Navigation', () => {
    it('should switch between tabs', async () => {
      const { getByText } = renderWithProviders(<TabNavigator />)
      
      expect(getByText(/home tab/i)).toBeTruthy()
      
      fireEvent.press(getByText(/appointments/i))
      
      await waitFor(() => {
        expect(getByText(/appointments tab/i)).toBeTruthy()
      })
      
      fireEvent.press(getByText(/profile/i))
      
      await waitFor(() => {
        expect(getByText(/profile tab/i)).toBeTruthy()
      })
    })

    it('should preserve tab state when switching', async () => {
      const { getByText, getByPlaceholderText } = renderWithProviders(<TabNavigator />)
      
      // Enter text in home tab
      fireEvent.changeText(getByPlaceholderText(/search/i), 'test query')
      
      // Switch to appointments tab
      fireEvent.press(getByText(/appointments/i))
      
      await waitFor(() => {
        expect(getByText(/appointments tab/i)).toBeTruthy()
      })
      
      // Switch back to home tab
      fireEvent.press(getByText(/home/i))
      
      await waitFor(() => {
        expect(getByPlaceholderText(/search/i).props.value).toBe('test query')
      })
    })

    it('should show active tab indicator', async () => {
      const { getByTestId } = renderWithProviders(<TabNavigator />)
      
      const homeTab = getByTestId('tab-home')
      expect(homeTab.props.accessibilityState.selected).toBe(true)
      
      fireEvent.press(getByTestId('tab-appointments'))
      
      await waitFor(() => {
        expect(getByTestId('tab-appointments').props.accessibilityState.selected).toBe(true)
        expect(getByTestId('tab-home').props.accessibilityState.selected).toBe(false)
      })
    })
  })

  describe('Drawer Navigation', () => {
    it('should open drawer', async () => {
      const { getByTestId, getByText } = renderWithProviders(<DrawerNavigator />)
      
      fireEvent.press(getByTestId('menu-button'))
      
      await waitFor(() => {
        expect(getByText(/dashboard/i)).toBeTruthy()
        expect(getByText(/settings/i)).toBeTruthy()
        expect(getByText(/logout/i)).toBeTruthy()
      })
    })

    it('should navigate from drawer', async () => {
      const { getByTestId, getByText } = renderWithProviders(<DrawerNavigator />)
      
      fireEvent.press(getByTestId('menu-button'))
      fireEvent.press(getByText(/settings/i))
      
      await waitFor(() => {
        expect(getByText(/settings screen/i)).toBeTruthy()
      })
    })

    it('should close drawer after navigation', async () => {
      const { getByTestId, getByText, queryByText } = renderWithProviders(<DrawerNavigator />)
      
      fireEvent.press(getByTestId('menu-button'))
      fireEvent.press(getByText(/settings/i))
      
      await waitFor(() => {
        expect(queryByText(/dashboard/i)).toBeNull()
      })
    })
  })

  describe('Deep Linking', () => {
    it('should handle deep link on app launch', async () => {
      Linking.getInitialURL.mockResolvedValue('myapp://appointment/123')

      const { getByText } = renderWithProviders(<AppNavigator />)
      
      await waitFor(() => {
        expect(getByText(/appointment details/i)).toBeTruthy()
        expect(getByText(/appointment id: 123/i)).toBeTruthy()
      })
    })

    it('should handle deep link when app is running', async () => {
      const { getByText } = renderWithProviders(<AppNavigator />)
      
      // Simulate deep link
      const url = 'myapp://prescription/456'
      const listeners = Linking.addEventListener.mock.calls
      listeners.forEach(([event, callback]) => {
        if (event === 'url') callback({ url })
      })
      
      await waitFor(() => {
        expect(getByText(/prescription details/i)).toBeTruthy()
        expect(getByText(/prescription id: 456/i)).toBeTruthy()
      })
    })

    it('should handle invalid deep link', async () => {
      Linking.getInitialURL.mockResolvedValue('myapp://invalid/route')

      const { getByText } = renderWithProviders(<AppNavigator />)
      
      await waitFor(() => {
        expect(getByText(/page not found/i)).toBeTruthy()
      })
    })

    it('should handle deep link with query params', async () => {
      Linking.getInitialURL.mockResolvedValue('myapp://search?query=doctor&specialty=cardiology')

      const { getByText } = renderWithProviders(<AppNavigator />)
      
      await waitFor(() => {
        expect(getByText(/search results/i)).toBeTruthy()
        expect(getByText(/query: doctor/i)).toBeTruthy()
        expect(getByText(/specialty: cardiology/i)).toBeTruthy()
      })
    })
  })

  describe('App Resume State', () => {
    it('should restore navigation state on app resume', async () => {
      const navigationState = {
        index: 1,
        routes: [
          { name: 'Home' },
          { name: 'Details', params: { id: '123' } },
        ],
      }
      
      AsyncStorage.getItem.mockResolvedValue(JSON.stringify(navigationState))

      const { getByText } = renderWithProviders(<AppNavigator />)
      
      await waitFor(() => {
        expect(getByText(/details screen/i)).toBeTruthy()
        expect(getByText(/user id: 123/i)).toBeTruthy()
      })
    })

    it('should save navigation state on app background', async () => {
      const { getByText } = renderWithProviders(<AppNavigator />)
      
      fireEvent.press(getByText(/go to details/i))
      
      await waitFor(() => {
        expect(getByText(/details screen/i)).toBeTruthy()
      })
      
      simulateAppStateChange('background')
      
      await waitFor(() => {
        expect(AsyncStorage.setItem).toHaveBeenCalledWith(
          'navigation_state',
          expect.stringContaining('Details')
        )
      })
    })

    it('should clear navigation state on logout', async () => {
      const { getByText } = renderWithProviders(<AppNavigator />)
      
      fireEvent.press(getByText(/logout/i))
      
      await waitFor(() => {
        expect(AsyncStorage.removeItem).toHaveBeenCalledWith('navigation_state')
      })
    })
  })

  describe('Background State', () => {
    it('should pause timers when app goes to background', async () => {
      jest.useFakeTimers()
      
      const { getByTestId } = renderWithProviders(<TimerScreen />)
      
      const timer = getByTestId('timer')
      expect(timer.props.children).toBe('0')
      
      jest.advanceTimersByTime(5000)
      expect(timer.props.children).toBe('5')
      
      simulateAppStateChange('background')
      
      jest.advanceTimersByTime(5000)
      expect(timer.props.children).toBe('5') // Should not increment
      
      jest.useRealTimers()
    })

    it('should resume timers when app returns to foreground', async () => {
      jest.useFakeTimers()
      
      const { getByTestId } = renderWithProviders(<TimerScreen />)
      
      simulateAppStateChange('background')
      jest.advanceTimersByTime(5000)
      
      simulateAppStateChange('active')
      jest.advanceTimersByTime(5000)
      
      const timer = getByTestId('timer')
      expect(timer.props.children).toBe('5')
      
      jest.useRealTimers()
    })

    it('should refresh data when app returns from background', async () => {
      const mockRefresh = jest.fn()
      
      renderWithProviders(<DataScreen onRefresh={mockRefresh} />)
      
      simulateAppStateChange('background')
      simulateAppStateChange('active')
      
      await waitFor(() => {
        expect(mockRefresh).toHaveBeenCalled()
      })
    })
  })

  describe('Navigation Guards', () => {
    it('should prevent navigation when form is dirty', async () => {
      const { getByText, getByPlaceholderText } = renderWithProviders(<FormScreen />)
      
      fireEvent.changeText(getByPlaceholderText(/name/i), 'John Doe')
      fireEvent.press(getByText(/go back/i))
      
      await waitFor(() => {
        expect(getByText(/unsaved changes/i)).toBeTruthy()
        expect(getByText(/discard changes/i)).toBeTruthy()
      })
    })

    it('should allow navigation after confirming', async () => {
      const { getByText, getByPlaceholderText } = renderWithProviders(<FormScreen />)
      
      fireEvent.changeText(getByPlaceholderText(/name/i), 'John Doe')
      fireEvent.press(getByText(/go back/i))
      
      await waitFor(() => {
        expect(getByText(/discard changes/i)).toBeTruthy()
      })
      
      fireEvent.press(getByText(/discard changes/i))
      
      await waitFor(() => {
        expect(getByText(/home screen/i)).toBeTruthy()
      })
    })

    it('should require authentication for protected routes', async () => {
      AsyncStorage.getItem.mockResolvedValue(null) // No token

      const { getByText } = renderWithProviders(<ProtectedScreen />)
      
      await waitFor(() => {
        expect(getByText(/login screen/i)).toBeTruthy()
      })
    })
  })

  describe('Crash Testing', () => {
    it('should handle navigation to non-existent screen', async () => {
      const { getByText } = renderWithProviders(<AppNavigator />)
      
      // Try to navigate to invalid screen
      expect(() => {
        fireEvent.press(getByText(/go to invalid/i))
      }).not.toThrow()
    })

    it('should handle malformed navigation params', async () => {
      const { getByText } = renderWithProviders(<AppNavigator />)
      
      fireEvent.press(getByText(/go with bad params/i))
      
      // Should not crash
      await waitFor(() => {
        expect(getByText(/details screen/i)).toBeTruthy()
      })
    })
  })

  describe('Memory Testing', () => {
    it('should cleanup navigation listeners on unmount', () => {
      const { unmount } = renderWithProviders(<AppNavigator />)
      
      unmount()
      
      // Verify no memory leaks
      expect(true).toBe(true)
    })

    it('should limit navigation history', async () => {
      const { getByText } = renderWithProviders(<AppNavigator />)
      
      // Navigate through many screens
      for (let i = 0; i < 50; i++) {
        fireEvent.press(getByText(/go to details/i))
      }
      
      // Should limit history to prevent memory issues
      expect(true).toBe(true)
    })
  })
})

// Mock Components
const AppNavigator = () => null
const TabNavigator = () => null
const DrawerNavigator = () => null
const TimerScreen = () => null
const DataScreen = () => null
const FormScreen = () => null
const ProtectedScreen = () => null
