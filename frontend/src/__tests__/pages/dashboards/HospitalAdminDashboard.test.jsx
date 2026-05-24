/**
 * HospitalAdminDashboard — Complete Test Suite
 * Tests: loading, error, stats display, bed occupancy, appointments table, empty state
 */
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { HospitalAdminDashboard } from '@/pages/dashboards/HospitalAdminDashboard'

// ── Mocks ─────────────────────────────────────────────────────────────────────
vi.mock('@/api/admin', () => ({
  adminAPI: { getDashboardStats: vi.fn() },
}))
vi.mock('@/api/appointment', () => ({
  appointmentAPI: { filter: vi.fn() },
}))
vi.mock('@/components/common/LoadingSpinner', () => ({
  LoadingSpinner: () => <div data-testid="loading-spinner">Loading...</div>,
}))
vi.mock('@/components/common/StatusBadge', () => ({
  StatusBadge: ({ status }) => <span data-testid={`badge-${status}`}>{status}</span>,
}))
vi.mock('@/components/common/EmptyState', () => ({
  EmptyState: ({ title }) => <div data-testid="empty-state">{title}</div>,
}))
vi.mock('@/components/ui/Table', () => ({
  Table: ({ rows, columns }) => (
    <table data-testid="appointments-table">
      <tbody>
        {rows.map((row, i) => (
          <tr key={i}>
            {columns.map((col) => (
              <td key={col.key}>{col.render ? col.render(row) : row[col.key]}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  ),
}))

import { adminAPI } from '@/api/admin'
import { appointmentAPI } from '@/api/appointment'

const MOCK_STATS = {
  totalDoctors: 12,
  totalAppointments: 340,
  pendingAppointments: 15,
  todayAppointments: 8,
  totalPatients: 150,
  activeAdmissions: 23,
  availableBeds: 47,
  totalBeds: 80,
  totalRevenue: 1250000,
  todayRevenue: 45000,
}

const MOCK_APPOINTMENTS = [
  {
    id: 1,
    patientName: 'John Doe',
    doctorName: 'Dr. Alice',
    appointmentDateTime: '2026-05-01T10:00:00',
    status: 'BOOKED',
    priority: 'MEDIUM',
  },
  {
    id: 2,
    patientName: 'Jane Smith',
    doctorName: 'Dr. Bob',
    appointmentDateTime: '2026-05-01T11:00:00',
    status: 'CONFIRMED',
    priority: 'HIGH',
  },
]

const renderDashboard = () =>
  render(
    <MemoryRouter>
      <HospitalAdminDashboard />
    </MemoryRouter>
  )

describe('HospitalAdminDashboard', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  // ── Loading State Tests ───────────────────────────────────────────────────────
  describe('Loading State', () => {
    it('shows loading spinner while data is fetching', () => {
      adminAPI.getDashboardStats.mockReturnValue(new Promise(() => {}))
      appointmentAPI.filter.mockReturnValue(new Promise(() => {}))
      renderDashboard()
      expect(screen.getByTestId('loading-spinner')).toBeInTheDocument()
    })
  })

  // ── Error State Tests ─────────────────────────────────────────────────────────
  describe('Error State', () => {
    it('shows error message when API fails', async () => {
      adminAPI.getDashboardStats.mockRejectedValue(new Error('Network error'))
      appointmentAPI.filter.mockRejectedValue(new Error('Network error'))
      renderDashboard()
      await waitFor(() => {
        expect(screen.getByText('Network error')).toBeInTheDocument()
      })
    })

    it('shows fallback error message when error has no message', async () => {
      adminAPI.getDashboardStats.mockRejectedValue({})
      appointmentAPI.filter.mockRejectedValue({})
      renderDashboard()
      await waitFor(() => {
        expect(screen.getByText('Failed to load dashboard')).toBeInTheDocument()
      })
    })
  })

  // ── Stats Display Tests ───────────────────────────────────────────────────────
  describe('Stats Display', () => {
    beforeEach(() => {
      adminAPI.getDashboardStats.mockResolvedValue({ data: MOCK_STATS })
      appointmentAPI.filter.mockResolvedValue({ data: { content: MOCK_APPOINTMENTS } })
    })

    it('renders dashboard title', async () => {
      renderDashboard()
      await waitFor(() => {
        expect(screen.getByText('Dashboard')).toBeInTheDocument()
      })
    })

    it('renders total doctors stat', async () => {
      renderDashboard()
      await waitFor(() => {
        expect(screen.getByText('12')).toBeInTheDocument()
      })
    })

    it('renders total appointments stat', async () => {
      renderDashboard()
      await waitFor(() => {
        expect(screen.getByText('340')).toBeInTheDocument()
      })
    })

    it('renders total patients stat', async () => {
      renderDashboard()
      await waitFor(() => {
        expect(screen.getByText('150')).toBeInTheDocument()
      })
    })

    it('renders revenue stat', async () => {
      renderDashboard()
      await waitFor(() => {
        // Revenue is formatted with en-IN locale: 1250000 → "12,50,000"
        // Use a regex that matches the formatted number
        expect(screen.getByText(/12,50,000|1250000|1,250,000/)).toBeInTheDocument()
      })
    })

    it('renders all 4 stat cards', async () => {
      renderDashboard()
      await waitFor(() => {
        expect(screen.getByText('Total Doctors')).toBeInTheDocument()
        expect(screen.getByText('Appointments')).toBeInTheDocument()
        expect(screen.getByText('Patients')).toBeInTheDocument()
        expect(screen.getByText('Revenue')).toBeInTheDocument()
      })
    })
  })

  // ── Bed Occupancy Tests ───────────────────────────────────────────────────────
  describe('Bed Occupancy', () => {
    beforeEach(() => {
      adminAPI.getDashboardStats.mockResolvedValue({ data: MOCK_STATS })
      appointmentAPI.filter.mockResolvedValue({ data: { content: [] } })
    })

    it('renders bed occupancy section', async () => {
      renderDashboard()
      await waitFor(() => {
        expect(screen.getByText('Bed Occupancy')).toBeInTheDocument()
      })
    })

    it('shows correct available beds count', async () => {
      renderDashboard()
      await waitFor(() => {
        expect(screen.getByText('47 available')).toBeInTheDocument()
      })
    })

    it('shows correct occupancy percentage', async () => {
      renderDashboard()
      await waitFor(() => {
        // (80-47)/80 * 100 = 41%
        expect(screen.getByText('41% occupied')).toBeInTheDocument()
      })
    })

    it('renders occupancy progress bar', async () => {
      renderDashboard()
      await waitFor(() => {
        const progressBar = document.querySelector('.bg-blue-700.h-full')
        expect(progressBar).toBeInTheDocument()
      })
    })

    it('handles zero total beds without division by zero', async () => {
      adminAPI.getDashboardStats.mockResolvedValue({
        data: { ...MOCK_STATS, totalBeds: 0, availableBeds: 0 },
      })
      renderDashboard()
      await waitFor(() => {
        expect(screen.getByText('0% occupied')).toBeInTheDocument()
      })
    })
  })

  // ── Appointments Table Tests ──────────────────────────────────────────────────
  describe('Appointments Table', () => {
    beforeEach(() => {
      adminAPI.getDashboardStats.mockResolvedValue({ data: MOCK_STATS })
      appointmentAPI.filter.mockResolvedValue({ data: { content: MOCK_APPOINTMENTS } })
    })

    it('renders recent appointments section', async () => {
      renderDashboard()
      await waitFor(() => {
        expect(screen.getByText('Recent Appointments')).toBeInTheDocument()
      })
    })

    it('renders appointments table with data', async () => {
      renderDashboard()
      await waitFor(() => {
        expect(screen.getByTestId('appointments-table')).toBeInTheDocument()
      })
    })

    it('renders patient names in table', async () => {
      renderDashboard()
      await waitFor(() => {
        expect(screen.getByText('John Doe')).toBeInTheDocument()
        expect(screen.getByText('Jane Smith')).toBeInTheDocument()
      })
    })

    it('renders status badges', async () => {
      renderDashboard()
      await waitFor(() => {
        expect(screen.getByTestId('badge-BOOKED')).toBeInTheDocument()
        expect(screen.getByTestId('badge-CONFIRMED')).toBeInTheDocument()
      })
    })
  })

  // ── Empty Appointments Tests ──────────────────────────────────────────────────
  describe('Empty Appointments', () => {
    it('shows empty state when no appointments', async () => {
      adminAPI.getDashboardStats.mockResolvedValue({ data: MOCK_STATS })
      appointmentAPI.filter.mockResolvedValue({ data: { content: [] } })
      renderDashboard()
      await waitFor(() => {
        expect(screen.getByTestId('empty-state')).toBeInTheDocument()
      })
    })
  })

  // ── Null Stats Handling ───────────────────────────────────────────────────────
  describe('Null Stats Handling', () => {
    it('handles null stats gracefully with zero defaults', async () => {
      adminAPI.getDashboardStats.mockResolvedValue({ data: {} })
      appointmentAPI.filter.mockResolvedValue({ data: { content: [] } })
      renderDashboard()
      await waitFor(() => {
        // Should show 0 for all stats
        const zeros = screen.getAllByText('0')
        expect(zeros.length).toBeGreaterThan(0)
      })
    })
  })
})
