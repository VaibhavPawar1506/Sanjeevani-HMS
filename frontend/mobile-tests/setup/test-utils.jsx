/**
 * Mobile Test Utilities
 * Helper functions for React Native Testing Library
 */

import React from 'react'
import { render } from '@testing-library/react-native'
import { NavigationContainer } from '@react-navigation/native'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

/**
 * Custom render function with all providers
 */
export function renderWithProviders(
  ui,
  {
    navigationProps = {},
    queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
        mutations: { retry: false },
      },
    }),
    ...renderOptions
  } = {}
) {
  function Wrapper({ children }) {
    return (
      <QueryClientProvider client={queryClient}>
        <NavigationContainer {...navigationProps}>
          {children}
        </NavigationContainer>
      </QueryClientProvider>
    )
  }

  return {
    ...render(ui, { wrapper: Wrapper, ...renderOptions }),
    queryClient,
  }
}

/**
 * Wait for async operations to complete
 */
export const waitForAsync = () => 
  new Promise(resolve => setTimeout(resolve, 0))

/**
 * Simulate network delay
 */
export const simulateNetworkDelay = (ms = 1000) =>
  new Promise(resolve => setTimeout(resolve, ms))

/**
 * Mock AsyncStorage with initial data
 */
export function mockAsyncStorage(initialData = {}) {
  const storage = { ...initialData }
  
  return {
    setItem: jest.fn((key, value) => {
      storage[key] = value
      return Promise.resolve()
    }),
    getItem: jest.fn((key) => Promise.resolve(storage[key] || null)),
    removeItem: jest.fn((key) => {
      delete storage[key]
      return Promise.resolve()
    }),
    clear: jest.fn(() => {
      Object.keys(storage).forEach(key => delete storage[key])
      return Promise.resolve()
    }),
    getAllKeys: jest.fn(() => Promise.resolve(Object.keys(storage))),
  }
}

/**
 * Mock network conditions
 */
export function mockNetworkCondition(condition) {
  const conditions = {
    online: {
      isConnected: true,
      isInternetReachable: true,
      type: 'wifi',
    },
    offline: {
      isConnected: false,
      isInternetReachable: false,
      type: 'none',
    },
    slow: {
      isConnected: true,
      isInternetReachable: true,
      type: 'cellular',
      details: {
        cellularGeneration: '2g',
      },
    },
  }
  
  return conditions[condition] || conditions.online
}

/**
 * Create mock navigation
 */
export function createMockNavigation(overrides = {}) {
  return {
    navigate: jest.fn(),
    goBack: jest.fn(),
    reset: jest.fn(),
    setOptions: jest.fn(),
    addListener: jest.fn(),
    removeListener: jest.fn(),
    dispatch: jest.fn(),
    isFocused: jest.fn(() => true),
    canGoBack: jest.fn(() => true),
    ...overrides,
  }
}

/**
 * Create mock route
 */
export function createMockRoute(params = {}) {
  return {
    key: 'test-route',
    name: 'TestScreen',
    params,
  }
}

/**
 * Simulate app state change
 */
export function simulateAppStateChange(state) {
  const AppState = require('react-native/Libraries/AppState/AppState')
  AppState.currentState = state
  
  // Trigger listeners
  const listeners = AppState.addEventListener.mock.calls
  listeners.forEach(([event, callback]) => {
    if (event === 'change') {
      callback(state)
    }
  })
}

/**
 * Simulate memory pressure
 */
export function simulateMemoryPressure(level = 'warning') {
  // Mock memory warning
  global.console.warn(`Memory pressure: ${level}`)
}

/**
 * Create test user data
 */
export function createTestUser(overrides = {}) {
  return {
    id: '123',
    email: 'test@example.com',
    fullName: 'Test User',
    role: 'DOCTOR',
    facilityName: 'Test Hospital',
    ...overrides,
  }
}

/**
 * Create test token
 */
export function createTestToken() {
  return 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IlRlc3QgVXNlciIsImlhdCI6MTUxNjIzOTAyMn0.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c'
}

export * from '@testing-library/react-native'
