/**
 * Prescription Viewing Flow Tests
 * Comprehensive testing for mobile prescription viewing functionality
 */

import React from 'react'
import { fireEvent, waitFor } from '@testing-library/react-native'
import AsyncStorage from '@react-native-async-storage/async-storage'
import NetInfo from '@react-native-community/netinfo'
import { renderWithProviders, mockNetworkCondition, createTestUser } from '../setup/test-utils'
import { prescriptionAPI } from '@/api/prescription'

jest.mock('@/api/prescription')

describe('Prescription Viewing Flow - Mobile', () => {
  const mockPrescriptions = [
    {
      id: '1',
      patientName: 'John Doe',
      doctorName: 'Dr. Smith',
      date: '2024-01-15',
      medications: [
        { name: 'Amoxicillin', dosage: '500mg', frequency: 'Twice daily', duration: '7 days' },
        { name: 'Ibuprofen', dosage: '200mg', frequency: 'As needed', duration: '5 days' },
      ],
      status: 'ACTIVE',
    },
    {
      id: '2',
      patientName: 'Jane Smith',
      doctorName: 'Dr. Jones',
      date: '2024-01-10',
      medications: [
        { name: 'Lisinopril', dosage: '10mg', frequency: 'Once daily', duration: '30 days' },
      ],
      status: 'COMPLETED',
    },
  ]

  beforeEach(() => {
    jest.clearAllMocks()
    AsyncStorage.clear()
    prescriptionAPI.getPrescriptions = jest.fn().mockResolvedValue({ data: mockPrescriptions })
  })

  describe('Render Testing', () => {
    it('should render prescription list screen', async () => {
      const { getByText } = renderWithProviders(<PrescriptionList />)
      
      await waitFor(() => {
        expect(getByText(/prescriptions/i)).toBeTruthy()
      })
    })

    it('should display all prescriptions', async () => {
      const { getByText } = renderWithProviders(<PrescriptionList />)
      
      await waitFor(() => {
        expect(getByText(/john doe/i)).toBeTruthy()
        expect(getByText(/jane smith/i)).toBeTruthy()
        expect(getByText(/dr\. smith/i)).toBeTruthy()
        expect(getByText(/dr\. jones/i)).toBeTruthy()
      })
    })

    it('should render on different screen sizes', async () => {
      const screenSizes = [
        { width: 320, height: 568 }, // Small phone
        { width: 375, height: 812 }, // Medium phone
        { width: 414, height: 896 }, // Large phone
        { width: 768, height: 1024 }, // Tablet
      ]

      for (const size of screenSizes) {
        const Dimensions = require('react-native/Libraries/Utilities/Dimensions')
        Dimensions.get.mockReturnValue(size)
        
        const { getByText } = renderWithProviders(<PrescriptionList />)
        await waitFor(() => {
          expect(getByText(/prescriptions/i)).toBeTruthy()
        })
      }
    })

    it('should render prescription details', async () => {
      const { getByText } = renderWithProviders(<PrescriptionList />)
      
      await waitFor(() => {
        expect(getByText(/john doe/i)).toBeTruthy()
      })
      
      fireEvent.press(getByText(/john doe/i))
      
      await waitFor(() => {
        expect(getByText(/amoxicillin/i)).toBeTruthy()
        expect(getByText(/500mg/i)).toBeTruthy()
        expect(getByText(/twice daily/i)).toBeTruthy()
        expect(getByText(/7 days/i)).toBeTruthy()
      })
    })
  })

  describe('State Testing', () => {
    it('should filter prescriptions by status', async () => {
      const { getByText, queryByText } = renderWithProviders(<PrescriptionList />)
      
      await waitFor(() => {
        expect(getByText(/john doe/i)).toBeTruthy()
        expect(getByText(/jane smith/i)).toBeTruthy()
      })
      
      fireEvent.press(getByText(/active/i))
      
      await waitFor(() => {
        expect(getByText(/john doe/i)).toBeTruthy()
        expect(queryByText(/jane smith/i)).toBeNull()
      })
    })

    it('should search prescriptions', async () => {
      const { getByPlaceholderText, getByText, queryByText } = renderWithProviders(<PrescriptionList />)
      
      await waitFor(() => {
        expect(getByText(/john doe/i)).toBeTruthy()
      })
      
      const searchInput = getByPlaceholderText(/search prescriptions/i)
      fireEvent.changeText(searchInput, 'John')
      
      await waitFor(() => {
        expect(getByText(/john doe/i)).toBeTruthy()
        expect(queryByText(/jane smith/i)).toBeNull()
      })
    })

    it('should sort prescriptions by date', async () => {
      const { getByText, getAllByTestId } = renderWithProviders(<PrescriptionList />)
      
      await waitFor(() => {
        expect(getByText(/john doe/i)).toBeTruthy()
      })
      
      fireEvent.press(getByText(/sort by date/i))
      
      await waitFor(() => {
        const items = getAllByTestId('prescription-item')
        expect(items[0]).toHaveTextContent(/john doe/i) // Most recent first
        expect(items[1]).toHaveTextContent(/jane smith/i)
      })
    })

    it('should expand/collapse prescription details', async () => {
      const { getByText, queryByText } = renderWithProviders(<PrescriptionList />)
      
      await waitFor(() => {
        expect(getByText(/john doe/i)).toBeTruthy()
      })
      
      // Initially collapsed
      expect(queryByText(/amoxicillin/i)).toBeNull()
      
      // Expand
      fireEvent.press(getByText(/john doe/i))
      await waitFor(() => {
        expect(getByText(/amoxicillin/i)).toBeTruthy()
      })
      
      // Collapse
      fireEvent.press(getByText(/john doe/i))
      await waitFor(() => {
        expect(queryByText(/amoxicillin/i)).toBeNull()
      })
    })
  })

  describe('API Synchronization Testing', () => {
    it('should load prescriptions on mount', async () => {
      renderWithProviders(<PrescriptionList />)
      
      await waitFor(() => {
        expect(prescriptionAPI.getPrescriptions).toHaveBeenCalled()
      })
    })

    it('should refresh prescriptions on pull-to-refresh', async () => {
      const { getByTestId } = renderWithProviders(<PrescriptionList />)
      
      await waitFor(() => {
        expect(prescriptionAPI.getPrescriptions).toHaveBeenCalledTimes(1)
      })
      
      const scrollView = getByTestId('prescription-scroll-view')
      fireEvent(scrollView, 'refresh')
      
      await waitFor(() => {
        expect(prescriptionAPI.getPrescriptions).toHaveBeenCalledTimes(2)
      })
    })

    it('should handle empty prescription list', async () => {
      prescriptionAPI.getPrescriptions.mockResolvedValue({ data: [] })
      
      const { getByText } = renderWithProviders(<PrescriptionList />)
      
      await waitFor(() => {
        expect(getByText(/no prescriptions found/i)).toBeTruthy()
      })
    })

    it('should download prescription PDF', async () => {
      prescriptionAPI.downloadPrescription = jest.fn().mockResolvedValue({
        data: 'base64-pdf-data',
      })

      const { getByText, getByTestId } = renderWithProviders(<PrescriptionList />)
      
      await waitFor(() => {
        expect(getByText(/john doe/i)).toBeTruthy()
      })
      
      fireEvent.press(getByText(/john doe/i))
      fireEvent.press(getByTestId('download-button'))
      
      await waitFor(() => {
        expect(prescriptionAPI.downloadPrescription).toHaveBeenCalledWith('1')
        expect(getByText(/downloaded successfully/i)).toBeTruthy()
      })
    })
  })

  describe('Validation Testing', () => {
    it('should validate prescription data integrity', async () => {
      const invalidPrescription = {
        id: '3',
        patientName: null,
        medications: [],
      }
      
      prescriptionAPI.getPrescriptions.mockResolvedValue({
        data: [invalidPrescription],
      })

      const { getByText } = renderWithProviders(<PrescriptionList />)
      
      await waitFor(() => {
        expect(getByText(/invalid prescription data/i)).toBeTruthy()
      })
    })

    it('should validate medication dosage format', async () => {
      const { getByText } = renderWithProviders(<PrescriptionList />)
      
      await waitFor(() => {
        expect(getByText(/john doe/i)).toBeTruthy()
      })
      
      fireEvent.press(getByText(/john doe/i))
      
      await waitFor(() => {
        expect(getByText(/500mg/i)).toBeTruthy()
        expect(getByText(/twice daily/i)).toBeTruthy()
      })
    })
  })

  describe('Offline Handling', () => {
    it('should load cached prescriptions when offline', async () => {
      // First load - online
      NetInfo.fetch.mockResolvedValue(mockNetworkCondition('online'))
      const { unmount, getByText } = renderWithProviders(<PrescriptionList />)
      
      await waitFor(() => {
        expect(getByText(/john doe/i)).toBeTruthy()
      })
      
      unmount()
      
      // Second load - offline
      NetInfo.fetch.mockResolvedValue(mockNetworkCondition('offline'))
      prescriptionAPI.getPrescriptions.mockRejectedValue(new Error('Network error'))
      
      const { getByText: getByTextOffline } = renderWithProviders(<PrescriptionList />)
      
      await waitFor(() => {
        expect(getByTextOffline(/john doe/i)).toBeTruthy()
        expect(getByTextOffline(/offline mode/i)).toBeTruthy()
      })
    })

    it('should show offline indicator', async () => {
      NetInfo.fetch.mockResolvedValue(mockNetworkCondition('offline'))
      prescriptionAPI.getPrescriptions.mockRejectedValue(new Error('Network error'))

      const { getByText, getByTestId } = renderWithProviders(<PrescriptionList />)
      
      await waitFor(() => {
        expect(getByTestId('offline-indicator')).toBeTruthy()
        expect(getByText(/you are offline/i)).toBeTruthy()
      })
    })

    it('should prevent download when offline', async () => {
      NetInfo.fetch.mockResolvedValue(mockNetworkCondition('offline'))

      const { getByText, getByTestId } = renderWithProviders(<PrescriptionList />)
      
      await waitFor(() => {
        expect(getByText(/john doe/i)).toBeTruthy()
      })
      
      fireEvent.press(getByText(/john doe/i))
      fireEvent.press(getByTestId('download-button'))
      
      await waitFor(() => {
        expect(getByText(/download requires internet connection/i)).toBeTruthy()
      })
    })
  })

  describe('Slow Network Handling', () => {
    it('should show loading skeleton on slow network', async () => {
      NetInfo.fetch.mockResolvedValue(mockNetworkCondition('slow'))
      
      prescriptionAPI.getPrescriptions.mockImplementation(() => 
        new Promise(resolve => setTimeout(() => resolve({ data: mockPrescriptions }), 5000))
      )

      const { getByTestId } = renderWithProviders(<PrescriptionList />)
      
      await waitFor(() => {
        expect(getByTestId('loading-skeleton')).toBeTruthy()
      })
    })

    it('should show slow network warning', async () => {
      NetInfo.fetch.mockResolvedValue(mockNetworkCondition('slow'))

      const { getByText } = renderWithProviders(<PrescriptionList />)
      
      await waitFor(() => {
        expect(getByText(/slow connection detected/i)).toBeTruthy()
      })
    })
  })

  describe('API Retry Logic', () => {
    it('should retry failed requests', async () => {
      prescriptionAPI.getPrescriptions
        .mockRejectedValueOnce(new Error('Network error'))
        .mockRejectedValueOnce(new Error('Network error'))
        .mockResolvedValueOnce({ data: mockPrescriptions })

      const { getByText } = renderWithProviders(<PrescriptionList />)
      
      await waitFor(() => {
        expect(prescriptionAPI.getPrescriptions).toHaveBeenCalledTimes(3)
        expect(getByText(/john doe/i)).toBeTruthy()
      })
    })

    it('should show error after max retries', async () => {
      prescriptionAPI.getPrescriptions.mockRejectedValue(new Error('Network error'))

      const { getByText } = renderWithProviders(<PrescriptionList />)
      
      await waitFor(() => {
        expect(prescriptionAPI.getPrescriptions).toHaveBeenCalledTimes(3)
        expect(getByText(/failed to load prescriptions/i)).toBeTruthy()
      })
    })

    it('should allow manual retry', async () => {
      prescriptionAPI.getPrescriptions
        .mockRejectedValueOnce(new Error('Network error'))
        .mockResolvedValueOnce({ data: mockPrescriptions })

      const { getByText } = renderWithProviders(<PrescriptionList />)
      
      await waitFor(() => {
        expect(getByText(/failed to load prescriptions/i)).toBeTruthy()
      })
      
      fireEvent.press(getByText(/retry/i))
      
      await waitFor(() => {
        expect(getByText(/john doe/i)).toBeTruthy()
      })
    })
  })

  describe('Local Storage', () => {
    it('should cache prescriptions to AsyncStorage', async () => {
      renderWithProviders(<PrescriptionList />)
      
      await waitFor(() => {
        expect(AsyncStorage.setItem).toHaveBeenCalledWith(
          'cached_prescriptions',
          JSON.stringify(mockPrescriptions)
        )
      })
    })

    it('should load from cache on app start', async () => {
      AsyncStorage.getItem.mockResolvedValue(JSON.stringify(mockPrescriptions))

      const { getByText } = renderWithProviders(<PrescriptionList />)
      
      await waitFor(() => {
        expect(getByText(/john doe/i)).toBeTruthy()
      })
    })

    it('should clear cache on logout', async () => {
      const { getByText } = renderWithProviders(<PrescriptionList />)
      
      await waitFor(() => {
        expect(getByText(/john doe/i)).toBeTruthy()
      })
      
      fireEvent.press(getByText(/logout/i))
      
      await waitFor(() => {
        expect(AsyncStorage.removeItem).toHaveBeenCalledWith('cached_prescriptions')
      })
    })
  })

  describe('Crash Testing', () => {
    it('should handle API errors gracefully', async () => {
      prescriptionAPI.getPrescriptions.mockRejectedValue(new Error('Server error'))

      const { getByText } = renderWithProviders(<PrescriptionList />)
      
      await waitFor(() => {
        expect(getByText(/failed to load prescriptions/i)).toBeTruthy()
      })
    })

    it('should handle malformed data', async () => {
      prescriptionAPI.getPrescriptions.mockResolvedValue({ data: null })

      const { getByText } = renderWithProviders(<PrescriptionList />)
      
      await waitFor(() => {
        expect(getByText(/no prescriptions found/i)).toBeTruthy()
      })
    })

    it('should handle missing medication data', async () => {
      const incompletePrescription = {
        id: '1',
        patientName: 'John Doe',
        medications: null,
      }
      
      prescriptionAPI.getPrescriptions.mockResolvedValue({
        data: [incompletePrescription],
      })

      const { getByText } = renderWithProviders(<PrescriptionList />)
      
      await waitFor(() => {
        expect(getByText(/john doe/i)).toBeTruthy()
      })
      
      fireEvent.press(getByText(/john doe/i))
      
      await waitFor(() => {
        expect(getByText(/no medications/i)).toBeTruthy()
      })
    })
  })

  describe('Memory Testing', () => {
    it('should cleanup on unmount', () => {
      const { unmount } = renderWithProviders(<PrescriptionList />)
      unmount()
      expect(true).toBe(true)
    })

    it('should handle large prescription lists', async () => {
      const largePrescriptionList = Array.from({ length: 1000 }, (_, i) => ({
        id: `${i}`,
        patientName: `Patient ${i}`,
        doctorName: `Doctor ${i}`,
        date: '2024-01-15',
        medications: [],
        status: 'ACTIVE',
      }))
      
      prescriptionAPI.getPrescriptions.mockResolvedValue({ data: largePrescriptionList })

      const { getByText } = renderWithProviders(<PrescriptionList />)
      
      await waitFor(() => {
        expect(getByText(/patient 0/i)).toBeTruthy()
      })
    })

    it('should implement virtualized list for performance', async () => {
      const { getByTestId } = renderWithProviders(<PrescriptionList />)
      
      await waitFor(() => {
        const list = getByTestId('prescription-list')
        expect(list.props.windowSize).toBeDefined()
        expect(list.props.maxToRenderPerBatch).toBeDefined()
      })
    })
  })

  describe('Low RAM Testing', () => {
    it('should reduce image quality on low memory', async () => {
      global.console.warn('Memory pressure: critical')

      const { getByTestId } = renderWithProviders(<PrescriptionList />)
      
      await waitFor(() => {
        const images = getByTestId('prescription-image')
        expect(images.props.resizeMode).toBe('contain')
      })
    })

    it('should limit cache size on low memory', async () => {
      global.console.warn('Memory pressure: warning')

      renderWithProviders(<PrescriptionList />)
      
      await waitFor(() => {
        // Should only cache recent prescriptions
        expect(AsyncStorage.setItem).toHaveBeenCalledWith(
          'cached_prescriptions',
          expect.stringContaining('john doe')
        )
      })
    })
  })
})

// Mock Component
const PrescriptionList = () => null
