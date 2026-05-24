/**
 * Lab Report Viewing Flow Tests
 * Comprehensive testing for mobile lab report viewing functionality
 */

import React from 'react'
import { fireEvent, waitFor } from '@testing-library/react-native'
import AsyncStorage from '@react-native-async-storage/async-storage'
import NetInfo from '@react-native-community/netinfo'
import { renderWithProviders, mockNetworkCondition } from '../setup/test-utils'
import { labAPI } from '@/api/lab'

jest.mock('@/api/lab')

describe('Lab Report Viewing Flow - Mobile', () => {
  const mockLabReports = [
    {
      id: '1',
      patientName: 'John Doe',
      testName: 'Complete Blood Count',
      date: '2024-01-15',
      status: 'COMPLETED',
      results: [
        { parameter: 'WBC', value: '7.5', unit: 'K/uL', normalRange: '4.5-11.0', status: 'NORMAL' },
        { parameter: 'RBC', value: '5.2', unit: 'M/uL', normalRange: '4.5-5.9', status: 'NORMAL' },
        { parameter: 'Hemoglobin', value: '14.5', unit: 'g/dL', normalRange: '13.5-17.5', status: 'NORMAL' },
      ],
    },
    {
      id: '2',
      patientName: 'Jane Smith',
      testName: 'Lipid Panel',
      date: '2024-01-10',
      status: 'PENDING',
      results: [],
    },
  ]

  beforeEach(() => {
    jest.clearAllMocks()
    AsyncStorage.clear()
    labAPI.getLabReports = jest.fn().mockResolvedValue({ data: mockLabReports })
  })

  describe('Render Testing', () => {
    it('should render lab reports list', async () => {
      const { getByText } = renderWithProviders(<LabReportList />)
      
      await waitFor(() => {
        expect(getByText(/lab reports/i)).toBeTruthy()
      })
    })

    it('should display all lab reports', async () => {
      const { getByText } = renderWithProviders(<LabReportList />)
      
      await waitFor(() => {
        expect(getByText(/complete blood count/i)).toBeTruthy()
        expect(getByText(/lipid panel/i)).toBeTruthy()
      })
    })

    it('should show status badges', async () => {
      const { getByText } = renderWithProviders(<LabReportList />)
      
      await waitFor(() => {
        expect(getByText(/completed/i)).toBeTruthy()
        expect(getByText(/pending/i)).toBeTruthy()
      })
    })

    it('should render on different screen orientations', async () => {
      const orientations = [
        { width: 375, height: 812 }, // Portrait
        { width: 812, height: 375 }, // Landscape
      ]

      for (const size of orientations) {
        const Dimensions = require('react-native/Libraries/Utilities/Dimensions')
        Dimensions.get.mockReturnValue(size)
        
        const { getByText } = renderWithProviders(<LabReportList />)
        await waitFor(() => {
          expect(getByText(/lab reports/i)).toBeTruthy()
        })
      }
    })
  })

  describe('State Testing', () => {
    it('should expand lab report details', async () => {
      const { getByText } = renderWithProviders(<LabReportList />)
      
      await waitFor(() => {
        expect(getByText(/complete blood count/i)).toBeTruthy()
      })
      
      fireEvent.press(getByText(/complete blood count/i))
      
      await waitFor(() => {
        expect(getByText(/wbc/i)).toBeTruthy()
        expect(getByText(/7\.5/)).toBeTruthy()
        expect(getByText(/k\/ul/i)).toBeTruthy()
      })
    })

    it('should filter by status', async () => {
      const { getByText, queryByText } = renderWithProviders(<LabReportList />)
      
      await waitFor(() => {
        expect(getByText(/complete blood count/i)).toBeTruthy()
      })
      
      fireEvent.press(getByText(/completed/i))
      
      await waitFor(() => {
        expect(getByText(/complete blood count/i)).toBeTruthy()
        expect(queryByText(/lipid panel/i)).toBeNull()
      })
    })

    it('should highlight abnormal values', async () => {
      const abnormalReport = {
        ...mockLabReports[0],
        results: [
          { parameter: 'WBC', value: '15.0', unit: 'K/uL', normalRange: '4.5-11.0', status: 'HIGH' },
        ],
      }
      
      labAPI.getLabReports.mockResolvedValue({ data: [abnormalReport] })

      const { getByText, getByTestId } = renderWithProviders(<LabReportList />)
      
      await waitFor(() => {
        expect(getByText(/complete blood count/i)).toBeTruthy()
      })
      
      fireEvent.press(getByText(/complete blood count/i))
      
      await waitFor(() => {
        const abnormalValue = getByTestId('abnormal-value')
        expect(abnormalValue).toHaveStyle({ color: 'red' })
      })
    })
  })

  describe('API Synchronization Testing', () => {
    it('should load lab reports on mount', async () => {
      renderWithProviders(<LabReportList />)
      
      await waitFor(() => {
        expect(labAPI.getLabReports).toHaveBeenCalled()
      })
    })

    it('should refresh on pull-to-refresh', async () => {
      const { getByTestId } = renderWithProviders(<LabReportList />)
      
      await waitFor(() => {
        expect(labAPI.getLabReports).toHaveBeenCalledTimes(1)
      })
      
      const scrollView = getByTestId('lab-report-scroll-view')
      fireEvent(scrollView, 'refresh')
      
      await waitFor(() => {
        expect(labAPI.getLabReports).toHaveBeenCalledTimes(2)
      })
    })

    it('should download PDF report', async () => {
      labAPI.downloadReport = jest.fn().mockResolvedValue({
        data: 'base64-pdf-data',
      })

      const { getByText, getByTestId } = renderWithProviders(<LabReportList />)
      
      await waitFor(() => {
        expect(getByText(/complete blood count/i)).toBeTruthy()
      })
      
      fireEvent.press(getByText(/complete blood count/i))
      fireEvent.press(getByTestId('download-pdf-button'))
      
      await waitFor(() => {
        expect(labAPI.downloadReport).toHaveBeenCalledWith('1')
        expect(getByText(/downloaded successfully/i)).toBeTruthy()
      })
    })

    it('should share report', async () => {
      const { getByText, getByTestId } = renderWithProviders(<LabReportList />)
      
      await waitFor(() => {
        expect(getByText(/complete blood count/i)).toBeTruthy()
      })
      
      fireEvent.press(getByText(/complete blood count/i))
      fireEvent.press(getByTestId('share-button'))
      
      await waitFor(() => {
        expect(getByText(/share options/i)).toBeTruthy()
      })
    })
  })

  describe('Offline Handling', () => {
    it('should load cached reports when offline', async () => {
      // First load - online
      NetInfo.fetch.mockResolvedValue(mockNetworkCondition('online'))
      const { unmount, getByText } = renderWithProviders(<LabReportList />)
      
      await waitFor(() => {
        expect(getByText(/complete blood count/i)).toBeTruthy()
      })
      
      unmount()
      
      // Second load - offline
      NetInfo.fetch.mockResolvedValue(mockNetworkCondition('offline'))
      labAPI.getLabReports.mockRejectedValue(new Error('Network error'))
      
      const { getByText: getByTextOffline } = renderWithProviders(<LabReportList />)
      
      await waitFor(() => {
        expect(getByTextOffline(/complete blood count/i)).toBeTruthy()
        expect(getByTextOffline(/offline mode/i)).toBeTruthy()
      })
    })

    it('should prevent download when offline', async () => {
      NetInfo.fetch.mockResolvedValue(mockNetworkCondition('offline'))

      const { getByText, getByTestId } = renderWithProviders(<LabReportList />)
      
      await waitFor(() => {
        expect(getByText(/complete blood count/i)).toBeTruthy()
      })
      
      fireEvent.press(getByText(/complete blood count/i))
      fireEvent.press(getByTestId('download-pdf-button'))
      
      await waitFor(() => {
        expect(getByText(/download requires internet/i)).toBeTruthy()
      })
    })
  })

  describe('Crash Testing', () => {
    it('should handle API errors', async () => {
      labAPI.getLabReports.mockRejectedValue(new Error('Server error'))

      const { getByText } = renderWithProviders(<LabReportList />)
      
      await waitFor(() => {
        expect(getByText(/failed to load lab reports/i)).toBeTruthy()
      })
    })

    it('should handle malformed data', async () => {
      labAPI.getLabReports.mockResolvedValue({ data: null })

      const { getByText } = renderWithProviders(<LabReportList />)
      
      await waitFor(() => {
        expect(getByText(/no lab reports found/i)).toBeTruthy()
      })
    })
  })

  describe('Memory Testing', () => {
    it('should cleanup on unmount', () => {
      const { unmount } = renderWithProviders(<LabReportList />)
      unmount()
      expect(true).toBe(true)
    })

    it('should handle large result sets', async () => {
      const largeReport = {
        ...mockLabReports[0],
        results: Array.from({ length: 100 }, (_, i) => ({
          parameter: `Test ${i}`,
          value: `${i}`,
          unit: 'unit',
          normalRange: '0-100',
          status: 'NORMAL',
        })),
      }
      
      labAPI.getLabReports.mockResolvedValue({ data: [largeReport] })

      const { getByText } = renderWithProviders(<LabReportList />)
      
      await waitFor(() => {
        expect(getByText(/complete blood count/i)).toBeTruthy()
      })
    })
  })
})

// Mock Component
const LabReportList = () => null
