/**
 * ConsultationModal — Complete Test Suite
 * Tests: open/close, form fields, prescription items, validation, save draft, complete
 */
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ConsultationModal } from '@/components/dashboard/ConsultationModal'

// ── Mocks ─────────────────────────────────────────────────────────────────────
vi.mock('@/api/consultation', () => ({
  consultationAPI: {
    create: vi.fn(),
    getByAppointment: vi.fn(),
  },
}))
vi.mock('@/api/pharmacy', () => ({
  pharmacyAPI: { getAll: vi.fn() },
}))
vi.mock('@/components/common/Modal', () => ({
  Modal: ({ isOpen, onClose, title, children, footer }) =>
    isOpen ? (
      <div data-testid="modal">
        <h2>{title}</h2>
        <div data-testid="modal-body">{children}</div>
        <div data-testid="modal-footer">{footer}</div>
        <button onClick={onClose} aria-label="Close modal">X</button>
      </div>
    ) : null,
}))
vi.mock('react-hot-toast', () => ({
  default: { success: vi.fn(), error: vi.fn() },
}))

import { consultationAPI } from '@/api/consultation'
import { pharmacyAPI } from '@/api/pharmacy'
import toast from 'react-hot-toast'

const MOCK_APPOINTMENT = {
  id: 1,
  patientName: 'John Doe',
  patientCode: 'JOHN1234',
  patientAge: 35,
  patientGender: 'MALE',
  patientBloodGroup: 'O+',
  appointmentDateTime: '2026-05-01T10:00:00',
  patientAllergies: 'Penicillin',
  patientExistingDiseases: 'Diabetes',
  patientPreviousMedicalHistory: 'Hypertension',
  symptoms: 'Fever and cough',
  notes: 'Patient looks pale',
  bloodPressure: '120/80',
  oxygenLevel: 98,
  pulseRate: 76,
  temperature: 98.6,
  height: 170,
  weight: 72,
}

const MOCK_MEDICINES = {
  content: [
    { id: 1, name: 'Paracetamol' },
    { id: 2, name: 'Amoxicillin' },
  ],
}

const renderModal = (props = {}) =>
  render(
    <ConsultationModal
      isOpen={true}
      onClose={vi.fn()}
      appointment={MOCK_APPOINTMENT}
      onComplete={vi.fn()}
      {...props}
    />
  )

describe('ConsultationModal', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    pharmacyAPI.getAll.mockResolvedValue({ data: MOCK_MEDICINES })
    consultationAPI.getByAppointment.mockResolvedValue({ data: null })
    consultationAPI.create.mockResolvedValue({})
  })

  // ── Visibility Tests ──────────────────────────────────────────────────────────
  describe('Visibility', () => {
    it('renders when isOpen=true', () => {
      renderModal()
      expect(screen.getByTestId('modal')).toBeInTheDocument()
    })

    it('renders nothing when isOpen=false', () => {
      render(
        <ConsultationModal
          isOpen={false}
          onClose={vi.fn()}
          appointment={MOCK_APPOINTMENT}
          onComplete={vi.fn()}
        />
      )
      expect(screen.queryByTestId('modal')).not.toBeInTheDocument()
    })

    it('renders nothing when appointment is null', () => {
      const { container } = render(
        <ConsultationModal
          isOpen={true}
          onClose={vi.fn()}
          appointment={null}
          onComplete={vi.fn()}
        />
      )
      expect(container.firstChild).toBeNull()
    })
  })

  // ── Patient Details Tests ─────────────────────────────────────────────────────
  describe('Patient Details', () => {
    it('renders patient name', async () => {
      renderModal()
      await waitFor(() => {
        expect(screen.getByText('John Doe')).toBeInTheDocument()
      })
    })

    it('renders patient code', async () => {
      renderModal()
      await waitFor(() => {
        expect(screen.getByText('JOHN1234')).toBeInTheDocument()
      })
    })

    it('renders patient age', async () => {
      renderModal()
      await waitFor(() => {
        expect(screen.getByText('35')).toBeInTheDocument()
      })
    })

    it('renders patient blood group', async () => {
      renderModal()
      await waitFor(() => {
        expect(screen.getByText('O+')).toBeInTheDocument()
      })
    })

    it('renders allergies', async () => {
      renderModal()
      await waitFor(() => {
        expect(screen.getByText('Penicillin')).toBeInTheDocument()
      })
    })
  })

  // ── Vitals Display Tests ──────────────────────────────────────────────────────
  describe('Vitals Display', () => {
    it('renders blood pressure', async () => {
      renderModal()
      await waitFor(() => {
        expect(screen.getByText('120/80')).toBeInTheDocument()
      })
    })

    it('renders oxygen level', async () => {
      renderModal()
      await waitFor(() => {
        expect(screen.getByText('98%')).toBeInTheDocument()
      })
    })

    it('renders temperature', async () => {
      renderModal()
      await waitFor(() => {
        expect(screen.getByText('98.6 F')).toBeInTheDocument()
      })
    })
  })

  // ── Form Field Tests ──────────────────────────────────────────────────────────
  describe('Form Fields', () => {
    it('renders diagnosis textarea', async () => {
      renderModal()
      await waitFor(() => {
        expect(screen.getByPlaceholderText('Final diagnosis...')).toBeInTheDocument()
      })
    })

    it('renders symptoms observed textarea', async () => {
      renderModal()
      await waitFor(() => {
        expect(screen.getByPlaceholderText("Patient's symptoms...")).toBeInTheDocument()
      })
    })

    it('pre-fills symptoms from appointment', async () => {
      renderModal()
      await waitFor(() => {
        const symptomsField = screen.getByPlaceholderText("Patient's symptoms...")
        expect(symptomsField.value).toBe('Fever and cough')
      })
    })

    it('renders severity dropdown', async () => {
      renderModal()
      await waitFor(() => {
        expect(screen.getByDisplayValue('Good')).toBeInTheDocument()
      })
    })

    it('renders admission recommendation dropdown', async () => {
      renderModal()
      await waitFor(() => {
        expect(screen.getByDisplayValue('OPD Only')).toBeInTheDocument()
      })
    })
  })

  // ── Prescription Tests ────────────────────────────────────────────────────────
  describe('Prescription', () => {
    it('renders empty prescription state', async () => {
      renderModal()
      await waitFor(() => {
        expect(screen.getByText('No medicines added to prescription.')).toBeInTheDocument()
      })
    })

    it('renders Add Medicine button', async () => {
      renderModal()
      await waitFor(() => {
        expect(screen.getByText('Add Medicine')).toBeInTheDocument()
      })
    })

    it('adds a medicine row when Add Medicine is clicked', async () => {
      const user = userEvent.setup()
      renderModal()
      await waitFor(() => screen.getByText('Add Medicine'))
      await user.click(screen.getByText('Add Medicine'))
      await waitFor(() => {
        expect(screen.getByPlaceholderText('Paracetamol')).toBeInTheDocument()
      })
    })

    it('removes medicine row when trash button is clicked', async () => {
      const user = userEvent.setup()
      renderModal()
      await waitFor(() => screen.getByText('Add Medicine'))
      await user.click(screen.getByText('Add Medicine'))
      await waitFor(() => screen.getByPlaceholderText('Paracetamol'))
      await user.click(screen.getByRole('button', { name: 'Remove medicine' }))
      await waitFor(() => {
        expect(screen.queryByPlaceholderText('Paracetamol')).not.toBeInTheDocument()
      })
    })

    it('renders frequency dropdown for medicine', async () => {
      const user = userEvent.setup()
      renderModal()
      await waitFor(() => screen.getByText('Add Medicine'))
      await user.click(screen.getByText('Add Medicine'))
      await waitFor(() => {
        expect(screen.getByDisplayValue('2 times/day')).toBeInTheDocument()
      })
    })
  })

  // ── Lab Test Recommendation Tests ─────────────────────────────────────────────
  describe('Lab Test Recommendation', () => {
    it('renders lab test checkbox', async () => {
      renderModal()
      await waitFor(() => {
        expect(screen.getByText('Recommend Lab Test')).toBeInTheDocument()
      })
    })

    it('shows lab test fields when checkbox is checked', async () => {
      const user = userEvent.setup()
      renderModal()
      await waitFor(() => screen.getByText('Recommend Lab Test'))
      const checkbox = screen.getByRole('checkbox')
      await user.click(checkbox)
      await waitFor(() => {
        expect(screen.getByPlaceholderText('Test type, e.g. CBC')).toBeInTheDocument()
      })
    })
  })

  // ── Validation Tests ──────────────────────────────────────────────────────────
  describe('Validation', () => {
    it('shows error toast when diagnosis is empty on complete', async () => {
      const user = userEvent.setup()
      renderModal()
      await waitFor(() => screen.getByText('Complete Consultation'))
      await user.click(screen.getByText('Complete Consultation'))
      await waitFor(() => {
        expect(toast.error).toHaveBeenCalledWith('Diagnosis is required')
      })
    })

    it('shows error when lab test is recommended but type is missing', async () => {
      const user = userEvent.setup()
      renderModal()
      await waitFor(() => screen.getByText('Recommend Lab Test'))
      // Check lab test checkbox
      await user.click(screen.getByRole('checkbox'))
      // Fill diagnosis
      await user.type(screen.getByPlaceholderText('Final diagnosis...'), 'Flu')
      // Try to complete
      await user.click(screen.getByText('Complete Consultation'))
      await waitFor(() => {
        expect(toast.error).toHaveBeenCalledWith('Test type and reason are required for lab recommendations')
      })
    })
  })

  // ── Save Draft Tests ──────────────────────────────────────────────────────────
  describe('Save Draft', () => {
    it('calls consultationAPI.create with complete=false on Save Draft', async () => {
      const user = userEvent.setup()
      renderModal()
      await waitFor(() => screen.getByText('Save Draft'))
      await user.click(screen.getByText('Save Draft'))
      await waitFor(() => {
        expect(consultationAPI.create).toHaveBeenCalledWith(
          expect.objectContaining({ complete: false })
        )
      })
    })

    it('shows success toast after save draft', async () => {
      const user = userEvent.setup()
      renderModal()
      await waitFor(() => screen.getByText('Save Draft'))
      await user.click(screen.getByText('Save Draft'))
      await waitFor(() => {
        expect(toast.success).toHaveBeenCalledWith('Consultation draft saved')
      })
    })
  })

  // ── Complete Consultation Tests ───────────────────────────────────────────────
  describe('Complete Consultation', () => {
    it('calls consultationAPI.create with complete=true when valid', async () => {
      const user = userEvent.setup()
      renderModal()
      await waitFor(() => screen.getByPlaceholderText('Final diagnosis...'))
      await user.type(screen.getByPlaceholderText('Final diagnosis...'), 'Viral fever')
      await user.click(screen.getByText('Complete Consultation'))
      await waitFor(() => {
        expect(consultationAPI.create).toHaveBeenCalledWith(
          expect.objectContaining({ complete: true, diagnosis: 'Viral fever' })
        )
      })
    })

    it('calls onComplete callback after successful completion', async () => {
      const onComplete = vi.fn()
      const user = userEvent.setup()
      render(
        <ConsultationModal
          isOpen={true}
          onClose={vi.fn()}
          appointment={MOCK_APPOINTMENT}
          onComplete={onComplete}
        />
      )
      await waitFor(() => screen.getByPlaceholderText('Final diagnosis...'))
      await user.type(screen.getByPlaceholderText('Final diagnosis...'), 'Viral fever')
      await user.click(screen.getByText('Complete Consultation'))
      await waitFor(() => {
        expect(onComplete).toHaveBeenCalledTimes(1)
      })
    })
  })

  // ── Loading Draft Tests ───────────────────────────────────────────────────────
  describe('Loading Draft', () => {
    it('shows loading indicator while fetching draft', async () => {
      consultationAPI.getByAppointment.mockReturnValue(new Promise(() => {}))
      renderModal()
      await waitFor(() => {
        expect(screen.getByText('Loading saved consultation details...')).toBeInTheDocument()
      })
    })

    it('pre-fills form with existing draft data', async () => {
      consultationAPI.getByAppointment.mockResolvedValue({
        data: {
          diagnosis: 'Existing diagnosis',
          symptomsObserved: 'Existing symptoms',
          severity: 'POOR',
          prescriptionItems: [],
        },
      })
      renderModal()
      await waitFor(() => {
        expect(screen.getByDisplayValue('Existing diagnosis')).toBeInTheDocument()
      })
    })
  })
})
