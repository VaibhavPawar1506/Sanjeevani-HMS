/**
 * NurseDashboard — Complete Test Suite
 * Tests: loading, tabs, vitals modal, confirm, admissions, patients tab
 */
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { NurseDashboard } from '@/pages/dashboards/NurseDashboard'

// ── Mocks ─────────────────────────────────────────────────────────────────────
vi.mock('@/api/admission', () => ({
  admissionAPI: { getActive: vi.fn() },
}))
vi.mock('@/api/ward', () => ({
  wardAPI: { getAll: vi.fn() },
}))
vi.mock('@/api/appointment', () => ({
  appointmentAPI: { getMy: vi.fn(), confirm: vi.fn(), recordVitals: vi.fn() },
}))
vi.mock('@/api/patient', () => ({
  patientAPI: { getAll: vi.fn() },
}))
vi.mock('@/components/common/LoadingSpinner', () => ({
  LoadingSpinner: () => <div data-testid="loading-spinner">Loading...</div>,
}))
vi.mock('@/components/common/StatusBadge', () => ({
  StatusBadge: ({ status }) => <span>{status}</span>,
}))
vi.mock('react-hot-toast', () => ({
  default: { success: vi.fn(), error: vi.fn(), info: vi.fn() },
}))

import { admissionAPI } from '@/api/admission'
import { wardAPI } from '@/api/ward'
import { appointmentAPI } from '@/api/appointment'
import { patientAPI } from '@/api/patient'
import toast from 'react-hot-toast'

const MOCK_APPOINTMENTS = [
  {
    id: 1,
    patientId: 10,
    patientName: 'John Doe',
    doctorName: 'Dr. Alice',
    appointmentDateTime: '2026-05-01T10:00:00',
    status: 'BOOKED',
    symptoms: 'Fever',
    priority: 'HIGH',
  },
  {
    id: 2,
    patientId: 11,
    patientName: 'Jane Smith',
    doctorName: 'Dr. Bob',
    appointmentDateTime: '2026-05-01T11:00:00',
    status: 'CONFIRMED',
    symptoms: 'Headache',
    priority: 'MEDIUM',
  },
]

const MOCK_WARDS = [
  { id: 1, wardNumber: 'W-GEN-01', wardType: 'GENERAL', totalBeds: 10, availableBeds: 7 },
  { id: 2, wardNumber: 'W-ICU-01', wardType: 'ICU', totalBeds: 5, availableBeds: 2 },
]

const MOCK_ADMISSIONS = [
  {
    id: 1,
    patientName: 'Bob Brown',
    doctorName: 'Dr. Charlie',
    wardNumber: 'W-GEN-01',
    wardType: 'GENERAL',
    bedNumber: 'W-GEN-01-B01',
    admissionDate: '2026-05-01T08:00:00',
    reason: 'Post-surgery observation',
  },
]

const MOCK_PATIENTS = {
  content: [
    { id: 10, patientCode: 'JOHN1234', fullName: 'John Doe', phone: '+919876543210', email: 'john@test.com', gender: 'MALE', bloodGroup: 'O+', createdAt: '2026-01-01T00:00:00' },
    { id: 11, patientCode: 'JANE5678', fullName: 'Jane Smith', phone: '+919876543211', email: 'jane@test.com', gender: 'FEMALE', bloodGroup: 'A+', createdAt: '2026-01-02T00:00:00' },
  ],
}

const renderDashboard = () =>
  render(
    <MemoryRouter>
      <NurseDashboard />
    </MemoryRouter>
  )

describe('NurseDashboard', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    admissionAPI.getActive.mockResolvedValue({ data: MOCK_ADMISSIONS })
    wardAPI.getAll.mockResolvedValue({ data: MOCK_WARDS })
    appointmentAPI.getMy.mockResolvedValue({ data: MOCK_APPOINTMENTS })
    patientAPI.getAll.mockResolvedValue({ data: MOCK_PATIENTS })
    appointmentAPI.confirm.mockResolvedValue({})
    appointmentAPI.recordVitals.mockResolvedValue({})
  })

  // ── Loading State ─────────────────────────────────────────────────────────────
  describe('Loading State', () => {
    it('shows loading spinner initially', () => {
      admissionAPI.getActive.mockReturnValue(new Promise(() => {}))
      wardAPI.getAll.mockReturnValue(new Promise(() => {}))
      appointmentAPI.getMy.mockReturnValue(new Promise(() => {}))
      patientAPI.getAll.mockReturnValue(new Promise(() => {}))
      renderDashboard()
      expect(screen.getByTestId('loading-spinner')).toBeInTheDocument()
    })
  })

  // ── Render Tests ──────────────────────────────────────────────────────────────
  describe('Rendering', () => {
    it('renders dashboard title', async () => {
      renderDashboard()
      await waitFor(() => {
        expect(screen.getByText('Nurse Dashboard')).toBeInTheDocument()
      })
    })

    it('renders stat cards', async () => {
      renderDashboard()
      await waitFor(() => {
        expect(screen.getByText('Awaiting Confirm')).toBeInTheDocument()
        expect(screen.getByText('Ready for Vitals')).toBeInTheDocument()
        expect(screen.getByText('Available Beds')).toBeInTheDocument()
        expect(screen.getByText('Active Admissions')).toBeInTheDocument()
      })
    })

    it('shows correct awaiting confirm count', async () => {
      renderDashboard()
      await waitFor(() => {
        // Find the "Awaiting Confirm" stat card specifically
        const awaitingLabel = screen.getByText('Awaiting Confirm')
        const statCard = awaitingLabel.closest('.glass-card')
        expect(statCard).toBeInTheDocument()
        // The value "1" is inside the same card
        expect(statCard.querySelector('p.text-3xl')).toHaveTextContent('1')
      })
    })
  })

  // ── Tab Navigation Tests ──────────────────────────────────────────────────────
  describe('Tab Navigation', () => {
    it('renders all three tabs', async () => {
      renderDashboard()
      await waitFor(() => {
        expect(screen.getByRole('button', { name: 'Appointments' })).toBeInTheDocument()
        expect(screen.getByRole('button', { name: 'Patients' })).toBeInTheDocument()
        expect(screen.getByRole('button', { name: 'Admissions' })).toBeInTheDocument()
      })
    })

    it('shows Appointments tab by default', async () => {
      renderDashboard()
      await waitFor(() => {
        expect(screen.getByText('Appointments Awaiting Confirmation')).toBeInTheDocument()
      })
    })

    it('switches to Patients tab when clicked', async () => {
      const user = userEvent.setup()
      renderDashboard()
      await waitFor(() => screen.getByRole('button', { name: 'Patients' }))
      await user.click(screen.getByRole('button', { name: 'Patients' }))
      await waitFor(() => {
        expect(screen.getByText('Patients List')).toBeInTheDocument()
      })
    })

    it('switches to Admissions tab when clicked', async () => {
      const user = userEvent.setup()
      renderDashboard()
      await waitFor(() => screen.getByRole('button', { name: 'Admissions' }))
      await user.click(screen.getByRole('button', { name: 'Admissions' }))
      await waitFor(() => {
        expect(screen.getByText('Current Admissions')).toBeInTheDocument()
      })
    })
  })

  // ── Appointments Tab Tests ────────────────────────────────────────────────────
  describe('Appointments Tab', () => {
    it('renders booked appointments section', async () => {
      renderDashboard()
      await waitFor(() => {
        expect(screen.getByText('Appointments Awaiting Confirmation')).toBeInTheDocument()
      })
    })

    it('renders confirmed appointments section', async () => {
      renderDashboard()
      await waitFor(() => {
        expect(screen.getByText('Confirmed — Record Vitals')).toBeInTheDocument()
      })
    })

    it('renders patient names', async () => {
      renderDashboard()
      await waitFor(() => {
        expect(screen.getByText('John Doe')).toBeInTheDocument()
        expect(screen.getByText('Jane Smith')).toBeInTheDocument()
      })
    })

    it('renders Confirm button for BOOKED appointments', async () => {
      renderDashboard()
      await waitFor(() => {
        expect(screen.getByRole('button', { name: 'Confirm' })).toBeInTheDocument()
      })
    })

    it('renders Record Vitals button for CONFIRMED appointments', async () => {
      renderDashboard()
      await waitFor(() => {
        expect(screen.getByRole('button', { name: 'Record Vitals' })).toBeInTheDocument()
      })
    })
  })

  // ── Confirm Action Tests ──────────────────────────────────────────────────────
  describe('Confirm Appointment', () => {
    it('calls appointmentAPI.confirm when Confirm clicked', async () => {
      const user = userEvent.setup()
      renderDashboard()
      await waitFor(() => screen.getByRole('button', { name: 'Confirm' }))
      await user.click(screen.getByRole('button', { name: 'Confirm' }))
      await waitFor(() => {
        expect(appointmentAPI.confirm).toHaveBeenCalledWith(1)
      })
    })

    it('shows success toast after confirm', async () => {
      const user = userEvent.setup()
      renderDashboard()
      await waitFor(() => screen.getByRole('button', { name: 'Confirm' }))
      await user.click(screen.getByRole('button', { name: 'Confirm' }))
      await waitFor(() => {
        expect(toast.success).toHaveBeenCalledWith('Appointment confirmed')
      })
    })
  })

  // ── Vitals Modal Tests ────────────────────────────────────────────────────────
  describe('Vitals Modal', () => {
    it('opens vitals modal when Record Vitals is clicked', async () => {
      const user = userEvent.setup()
      renderDashboard()
      await waitFor(() => screen.getByRole('button', { name: 'Record Vitals' }))
      await user.click(screen.getByRole('button', { name: 'Record Vitals' }))
      await waitFor(() => {
        // Modal title contains "Record Vitals" — check for the Height field which is unique to the modal
        expect(screen.getByText('Height (cm)')).toBeInTheDocument()
      })
    })

    it('renders all vitals fields in modal', async () => {
      const user = userEvent.setup()
      renderDashboard()
      await waitFor(() => screen.getByRole('button', { name: 'Record Vitals' }))
      await user.click(screen.getByRole('button', { name: 'Record Vitals' }))
      await waitFor(() => {
        expect(screen.getByText('Height (cm)')).toBeInTheDocument()
        expect(screen.getByText('Weight (kg)')).toBeInTheDocument()
        expect(screen.getByText('Blood Pressure')).toBeInTheDocument()
        expect(screen.getByText('O2 Level (%)')).toBeInTheDocument()
        expect(screen.getByText('Pulse Rate (/min)')).toBeInTheDocument()
        expect(screen.getByText('Temperature (F)')).toBeInTheDocument()
      })
    })

    it('closes vitals modal when Cancel is clicked', async () => {
      const user = userEvent.setup()
      renderDashboard()
      await waitFor(() => screen.getByRole('button', { name: 'Record Vitals' }))
      await user.click(screen.getByRole('button', { name: 'Record Vitals' }))
      await waitFor(() => screen.getByText('Height (cm)'))
      await user.click(screen.getByRole('button', { name: 'Cancel' }))
      await waitFor(() => {
        expect(screen.queryByText('Height (cm)')).not.toBeInTheDocument()
      })
    })

    it('calls recordVitals API when Save Vitals is clicked', async () => {
      const user = userEvent.setup()
      renderDashboard()
      await waitFor(() => screen.getByRole('button', { name: 'Record Vitals' }))
      await user.click(screen.getByRole('button', { name: 'Record Vitals' }))
      await waitFor(() => screen.getByText('Height (cm)'))
      await user.click(screen.getByRole('button', { name: 'Save Vitals' }))
      await waitFor(() => {
        expect(appointmentAPI.recordVitals).toHaveBeenCalledWith(2, expect.any(Object))
      })
    })

    it('shows medical history notes field when AVAILABLE is selected', async () => {
      const user = userEvent.setup()
      renderDashboard()
      await waitFor(() => screen.getByRole('button', { name: 'Record Vitals' }))
      await user.click(screen.getByRole('button', { name: 'Record Vitals' }))
      await waitFor(() => screen.getByText('Medical History'))
      await user.selectOptions(screen.getByRole('combobox'), 'AVAILABLE')
      await waitFor(() => {
        expect(screen.getByText('Medical History Notes')).toBeInTheDocument()
      })
    })
  })

  // ── Patients Tab Tests ────────────────────────────────────────────────────────
  describe('Patients Tab', () => {
    it('renders patient list when Patients tab is active', async () => {
      const user = userEvent.setup()
      renderDashboard()
      await waitFor(() => screen.getByRole('button', { name: 'Patients' }))
      await user.click(screen.getByRole('button', { name: 'Patients' }))
      await waitFor(() => {
        expect(screen.getByText('John Doe')).toBeInTheDocument()
        expect(screen.getByText('Jane Smith')).toBeInTheDocument()
      })
    })

    it('renders patient codes', async () => {
      const user = userEvent.setup()
      renderDashboard()
      await waitFor(() => screen.getByRole('button', { name: 'Patients' }))
      await user.click(screen.getByRole('button', { name: 'Patients' }))
      await waitFor(() => {
        expect(screen.getByText('JOHN1234')).toBeInTheDocument()
      })
    })
  })

  // ── Admissions Tab Tests ──────────────────────────────────────────────────────
  describe('Admissions Tab', () => {
    it('renders admissions when Admissions tab is active', async () => {
      const user = userEvent.setup()
      renderDashboard()
      await waitFor(() => screen.getByRole('button', { name: 'Admissions' }))
      await user.click(screen.getByRole('button', { name: 'Admissions' }))
      await waitFor(() => {
        expect(screen.getByText('Bob Brown')).toBeInTheDocument()
        expect(screen.getByText('Post-surgery observation')).toBeInTheDocument()
      })
    })

    it('shows empty state when no admissions', async () => {
      admissionAPI.getActive.mockResolvedValue({ data: [] })
      const user = userEvent.setup()
      renderDashboard()
      await waitFor(() => screen.getByRole('button', { name: 'Admissions' }))
      await user.click(screen.getByRole('button', { name: 'Admissions' }))
      await waitFor(() => {
        expect(screen.getByText('No active admissions')).toBeInTheDocument()
      })
    })
  })

  // ── Error State Tests ─────────────────────────────────────────────────────────
  describe('Error State', () => {
    it('shows error message when API fails', async () => {
      admissionAPI.getActive.mockRejectedValue(new Error('Failed to load'))
      wardAPI.getAll.mockRejectedValue(new Error('Failed to load'))
      appointmentAPI.getMy.mockRejectedValue(new Error('Failed to load'))
      patientAPI.getAll.mockRejectedValue(new Error('Failed to load'))
      renderDashboard()
      await waitFor(() => {
        expect(screen.getByText('Failed to load')).toBeInTheDocument()
      })
    })
  })
})
