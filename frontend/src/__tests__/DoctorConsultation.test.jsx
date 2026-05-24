import { describe, test, expect, vi, beforeEach } from 'vitest'
import * as matchers from '@testing-library/jest-dom/matchers'
expect.extend(matchers)

import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import React from 'react'
import { DoctorDashboard } from '../pages/dashboards/DoctorDashboard'
import { appointmentAPI } from '../api/appointment'

// Mock API endpoints
vi.mock('../api/appointment', () => ({
  appointmentAPI: {
    getMy: vi.fn(),
    joinVideo: vi.fn(),
  },
}))

// Mock Zustand authStore
vi.mock('../store/authStore', () => ({
  useAuthStore: () => ({
    user: { id: 1, fullName: 'Dr. House' },
    token: 'jwt_doctor_token',
  }),
}))

// Mock Component Sub-Modals & common shells
vi.mock('@/components/common/PageHeader', () => ({
  PageHeader: ({ title }) => <div data-testid="page-header">{title}</div>,
}))
vi.mock('@/components/common/FilterBar', () => ({
  FilterBar: () => <div data-testid="filter-bar">Filter</div>,
}))
vi.mock('@/components/dashboard/StatCard', () => ({
  StatCard: ({ title, value }) => (
    <div data-testid="stat-card">
      {title}: {value}
    </div>
  ),
}))
vi.mock('@/components/common/StatusBadge', () => ({
  StatusBadge: ({ status }) => <span>{status}</span>,
}))
vi.mock('@/components/dashboard/ConsultationModal', () => ({
  ConsultationModal: () => <div data-testid="consultation-modal">Consultation Modal</div>,
}))
vi.mock('@/components/dashboard/CriticalActionModal', () => ({
  CriticalActionModal: () => <div data-testid="critical-modal">Critical Modal</div>,
}))
vi.mock('@/api/realtime', () => ({
  connectRealtime: () => vi.fn(),
}))

// Mock window.open
const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null)

describe('HMS Web Doctor Dashboard Telemedicine TDD Test Suite', () => {
  const mockAppointments = [
    {
      id: 501,
      patientName: 'John Doe',
      symptoms: 'Fever and cold',
      height: 175,
      weight: 70,
      bloodPressure: '120/80',
      appointmentDateTime: new Date().toISOString(),
      isVideo: true, // Triggers Video Join CTA
      status: 'CONFIRMED',
    },
  ]

  beforeEach(() => {
    vi.clearAllMocks()
    appointmentAPI.getMy.mockResolvedValue({ data: mockAppointments })
  })

  test('Step 1: Renders dashboard headers, active stats, and patient lists', async () => {
    render(<DoctorDashboard />)

    await waitFor(() => {
      expect(screen.getByTestId('page-header')).toHaveTextContent('Doctor Dashboard')
      expect(screen.getByText('John Doe')).toBeInTheDocument()
      expect(screen.getByText('Fever and cold')).toBeInTheDocument()
    })
  })

  test('Step 2: Video consult button renders and opens secure WebRTC Jitsi link in a new tab', async () => {
    appointmentAPI.joinVideo.mockResolvedValue({
      data: { videoMeetingLink: 'https://meet.jit.si/Curaflow-Consultation-room456' },
    })

    render(<DoctorDashboard />)

    await waitFor(() => screen.getByText('🎥 Join Video Call'))
    const joinBtn = screen.getByText('🎥 Join Video Call')
    fireEvent.click(joinBtn)

    await waitFor(() => {
      expect(appointmentAPI.joinVideo).toHaveBeenCalledWith(501)
      expect(openSpy).toHaveBeenCalledWith('https://meet.jit.si/Curaflow-Consultation-room456', '_blank')
    })
  })
})
