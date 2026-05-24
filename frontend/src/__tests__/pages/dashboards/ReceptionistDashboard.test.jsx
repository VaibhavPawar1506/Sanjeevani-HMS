/**
 * ReceptionistDashboard — Complete Test Suite
 * Tests: loading, appointments, confirm/cancel actions, bill modal, filter, billing pending
 */
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { ReceptionistDashboard } from '@/pages/dashboards/ReceptionistDashboard'

// ── Mocks ─────────────────────────────────────────────────────────────────────
vi.mock('@/api/appointment', () => ({
  appointmentAPI: {
    getMy: vi.fn(),
    confirm: vi.fn(),
    cancel: vi.fn(),
    billingPending: vi.fn(),
  },
}))
vi.mock('@/api/billing', () => ({
  billingAPI: { generate: vi.fn() },
}))
vi.mock('@/components/common/LoadingSpinner', () => ({
  LoadingSpinner: () => <div data-testid="loading-spinner">Loading...</div>,
}))
vi.mock('@/components/common/StatusBadge', () => ({
  StatusBadge: ({ status }) => <span>{status}</span>,
}))
vi.mock('react-hot-toast', () => ({
  default: { success: vi.fn(), error: vi.fn() },
}))

import { appointmentAPI } from '@/api/appointment'
import { billingAPI } from '@/api/billing'
import toast from 'react-hot-toast'

const MOCK_APPOINTMENTS = [
  {
    id: 1,
    patientName: 'John Doe',
    doctorName: 'Dr. Alice',
    appointmentDateTime: '2026-05-01T10:00:00',
    status: 'BOOKED',
    symptoms: 'Fever',
    specialization: 'Cardiology',
    patientId: 10,
  },
  {
    id: 2,
    patientName: 'Jane Smith',
    doctorName: 'Dr. Bob',
    appointmentDateTime: '2026-05-01T11:00:00',
    status: 'CONFIRMED',
    symptoms: 'Headache',
    specialization: 'Neurology',
    patientId: 11,
  },
  {
    id: 3,
    patientName: 'Bob Brown',
    doctorName: 'Dr. Charlie',
    appointmentDateTime: '2026-05-01T12:00:00',
    status: 'COMPLETED',
    symptoms: 'Back pain',
    specialization: 'Orthopedics',
    patientId: 12,
  },
]

const MOCK_BILLING_PENDING = [
  {
    id: 3,
    patientName: 'Bob Brown',
    patientCode: 'BOBB1234',
    doctorName: 'Dr. Charlie',
    specialization: 'Orthopedics',
    appointmentDateTime: '2026-05-01T12:00:00',
    status: 'COMPLETED',
    patientId: 12,
  },
]

const renderDashboard = () =>
  render(
    <MemoryRouter>
      <ReceptionistDashboard />
    </MemoryRouter>
  )

describe('ReceptionistDashboard', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    appointmentAPI.getMy.mockResolvedValue({ data: MOCK_APPOINTMENTS })
    appointmentAPI.billingPending.mockResolvedValue({ data: MOCK_BILLING_PENDING })
    appointmentAPI.confirm.mockResolvedValue({})
    appointmentAPI.cancel.mockResolvedValue({})
    billingAPI.generate.mockResolvedValue({})
  })

  // ── Loading State ─────────────────────────────────────────────────────────────
  describe('Loading State', () => {
    it('shows loading spinner initially', () => {
      appointmentAPI.getMy.mockReturnValue(new Promise(() => {}))
      appointmentAPI.billingPending.mockReturnValue(new Promise(() => {}))
      renderDashboard()
      expect(screen.getByTestId('loading-spinner')).toBeInTheDocument()
    })
  })

  // ── Render Tests ──────────────────────────────────────────────────────────────
  describe('Rendering', () => {
    it('renders dashboard title', async () => {
      renderDashboard()
      await waitFor(() => {
        expect(screen.getByText('Receptionist Dashboard')).toBeInTheDocument()
      })
    })

    it('renders stat cards', async () => {
      renderDashboard()
      await waitFor(() => {
        expect(screen.getByText('Total')).toBeInTheDocument()
        expect(screen.getByText('Needs Confirm')).toBeInTheDocument()
        // "Confirmed" appears in stat card + filter dropdown option
        const confirmedEls = screen.getAllByText('Confirmed')
        expect(confirmedEls.length).toBeGreaterThan(0)
        // "Billing Pending" appears in stat card + billing pending table badge
        const billingPendingEls = screen.getAllByText('Billing Pending')
        expect(billingPendingEls.length).toBeGreaterThan(0)
      })
    })

    it('renders correct total appointments count', async () => {
      renderDashboard()
      await waitFor(() => {
        expect(screen.getByText('3')).toBeInTheDocument()
      })
    })

    it('renders appointments table', async () => {
      renderDashboard()
      await waitFor(() => {
        expect(screen.getByText('John Doe')).toBeInTheDocument()
        expect(screen.getByText('Jane Smith')).toBeInTheDocument()
      })
    })
  })

  // ── Filter Tests ──────────────────────────────────────────────────────────────
  describe('Status Filter', () => {
    it('renders filter dropdown', async () => {
      renderDashboard()
      await waitFor(() => {
        expect(screen.getByRole('combobox')).toBeInTheDocument()
      })
    })

    it('filters to show only BOOKED appointments', async () => {
      const user = userEvent.setup()
      renderDashboard()
      await waitFor(() => screen.getByRole('combobox'))
      await user.selectOptions(screen.getByRole('combobox'), 'BOOKED')
      await waitFor(() => {
        expect(screen.getByText('John Doe')).toBeInTheDocument()
        expect(screen.queryByText('Jane Smith')).not.toBeInTheDocument()
      })
    })

    it('shows all appointments when filter is cleared', async () => {
      const user = userEvent.setup()
      renderDashboard()
      await waitFor(() => screen.getByRole('combobox'))
      await user.selectOptions(screen.getByRole('combobox'), 'BOOKED')
      await user.selectOptions(screen.getByRole('combobox'), '')
      await waitFor(() => {
        expect(screen.getByText('John Doe')).toBeInTheDocument()
        expect(screen.getByText('Jane Smith')).toBeInTheDocument()
      })
    })
  })

  // ── Confirm Action Tests ──────────────────────────────────────────────────────
  describe('Confirm Appointment', () => {
    it('renders Confirm button for BOOKED appointments', async () => {
      renderDashboard()
      await waitFor(() => {
        expect(screen.getByRole('button', { name: 'Confirm' })).toBeInTheDocument()
      })
    })

    it('calls appointmentAPI.confirm when Confirm is clicked', async () => {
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

    it('shows error toast when confirm fails', async () => {
      appointmentAPI.confirm.mockRejectedValue({ message: 'Server error' })
      const user = userEvent.setup()
      renderDashboard()
      await waitFor(() => screen.getByRole('button', { name: 'Confirm' }))
      await user.click(screen.getByRole('button', { name: 'Confirm' }))
      await waitFor(() => {
        expect(toast.error).toHaveBeenCalled()
      })
    })
  })

  // ── Cancel Action Tests ───────────────────────────────────────────────────────
  describe('Cancel Appointment', () => {
    it('renders Cancel button for BOOKED appointments', async () => {
      renderDashboard()
      await waitFor(() => {
        expect(screen.getByRole('button', { name: 'Cancel' })).toBeInTheDocument()
      })
    })

    it('calls appointmentAPI.cancel when Cancel is clicked', async () => {
      const user = userEvent.setup()
      renderDashboard()
      await waitFor(() => screen.getByRole('button', { name: 'Cancel' }))
      await user.click(screen.getByRole('button', { name: 'Cancel' }))
      await waitFor(() => {
        expect(appointmentAPI.cancel).toHaveBeenCalledWith(1)
      })
    })
  })

  // ── Billing Pending Tests ─────────────────────────────────────────────────────
  describe('Billing Pending Section', () => {
    it('renders billing pending section when data exists', async () => {
      renderDashboard()
      await waitFor(() => {
        expect(screen.getByText('Billing Pending — Completed Appointments')).toBeInTheDocument()
      })
    })

    it('shows patient name in billing pending', async () => {
      renderDashboard()
      await waitFor(() => {
        // Bob Brown appears in both billing pending table and appointments table
        const matches = screen.getAllByText('Bob Brown')
        expect(matches.length).toBeGreaterThan(0)
      })
    })

    it('renders Generate Bill button', async () => {
      renderDashboard()
      await waitFor(() => {
        expect(screen.getByRole('button', { name: /generate bill/i })).toBeInTheDocument()
      })
    })

    it('does not render billing section when no pending bills', async () => {
      appointmentAPI.billingPending.mockResolvedValue({ data: [] })
      renderDashboard()
      await waitFor(() => {
        expect(screen.queryByText('Billing Pending — Completed Appointments')).not.toBeInTheDocument()
      })
    })
  })

  // ── Bill Generation Modal Tests ───────────────────────────────────────────────
  describe('Bill Generation Modal', () => {
    it('opens bill modal when Generate Bill is clicked', async () => {
      const user = userEvent.setup()
      renderDashboard()
      // Click the first "Generate Bill" button (in the billing pending table)
      await waitFor(() => screen.getAllByRole('button', { name: /generate bill/i }))
      const generateBtns = screen.getAllByRole('button', { name: /generate bill/i })
      await user.click(generateBtns[0])
      await waitFor(() => {
        expect(screen.getByText('Consultation Fee (₹)')).toBeInTheDocument()
      })
    })

    it('closes modal when Cancel is clicked', async () => {
      const user = userEvent.setup()
      renderDashboard()
      await waitFor(() => screen.getByRole('button', { name: /generate bill/i }))
      await user.click(screen.getByRole('button', { name: /generate bill/i }))
      await waitFor(() => screen.getByText('Consultation Fee (₹)'))
      // Click the Cancel button inside the modal
      const cancelBtns = screen.getAllByRole('button', { name: 'Cancel' })
      await user.click(cancelBtns[cancelBtns.length - 1])
      await waitFor(() => {
        expect(screen.queryByText('Consultation Fee (₹)')).not.toBeInTheDocument()
      })
    })

    it('shows total amount calculation', async () => {
      const user = userEvent.setup()
      renderDashboard()
      await waitFor(() => screen.getByRole('button', { name: /generate bill/i }))
      await user.click(screen.getByRole('button', { name: /generate bill/i }))
      await waitFor(() => {
        expect(screen.getByText('Total Amount')).toBeInTheDocument()
        expect(screen.getByText('₹500.00')).toBeInTheDocument()
      })
    })

    it('calls billingAPI.generate when bill is submitted', async () => {
      const user = userEvent.setup()
      renderDashboard()
      await waitFor(() => screen.getByRole('button', { name: /generate bill/i }))
      await user.click(screen.getByRole('button', { name: /generate bill/i }))
      await waitFor(() => screen.getByText('Consultation Fee (₹)'))
      // Click the Generate Bill button in the modal footer
      const generateBtns = screen.getAllByRole('button', { name: /generate bill/i })
      await user.click(generateBtns[generateBtns.length - 1])
      await waitFor(() => {
        expect(billingAPI.generate).toHaveBeenCalled()
      })
    })
  })

  // ── Refresh Tests ─────────────────────────────────────────────────────────────
  describe('Refresh', () => {
    it('renders Refresh button', async () => {
      renderDashboard()
      await waitFor(() => {
        expect(screen.getByRole('button', { name: 'Refresh' })).toBeInTheDocument()
      })
    })

    it('calls API again when Refresh is clicked', async () => {
      const user = userEvent.setup()
      renderDashboard()
      await waitFor(() => screen.getByRole('button', { name: 'Refresh' }))
      await user.click(screen.getByRole('button', { name: 'Refresh' }))
      await waitFor(() => {
        expect(appointmentAPI.getMy).toHaveBeenCalledTimes(2)
      })
    })
  })
})
