import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderWithProviders } from '@/__tests__/utils/renderWithProviders'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Sidebar } from '@/layouts/Sidebar'
import * as authStore from '@/store/authStore'

vi.mock('@/store/authStore')
vi.mock('@/api/user', () => ({
  userAPI: {
    updateProfile: vi.fn().mockResolvedValue({}),
  },
}))

describe('Sidebar', () => {
  const mockUser = {
    id: 1,
    fullName: 'John Doe',
    email: 'john@example.com',
    phone: '+1234567890',
    role: 'DOCTOR',
  }

  beforeEach(() => {
    vi.mocked(authStore.useAuthStore).mockReturnValue({
      user: mockUser,
      setUser: vi.fn(),
    })
  })

  it('renders sidebar when open', () => {
    renderWithProviders(<Sidebar isOpen={true} onToggle={vi.fn()} />)
    expect(screen.getByText('Sanjeevani')).toBeInTheDocument()
  })

  it('renders navigation items for doctor role', () => {
    renderWithProviders(<Sidebar isOpen={true} onToggle={vi.fn()} />)
    expect(screen.getByText('Dashboard')).toBeInTheDocument()
    expect(screen.getByText('Appointments')).toBeInTheDocument()
    expect(screen.getByText('Patients')).toBeInTheDocument()
  })

  it('calls onToggle when close button clicked', async () => {
    const user = userEvent.setup()
    const onToggle = vi.fn()
    renderWithProviders(<Sidebar isOpen={true} onToggle={onToggle} />)
    
    await user.click(screen.getByLabelText(/close navigation/i))
    expect(onToggle).toHaveBeenCalled()
  })

  it('navigates when nav item clicked', async () => {
    const user = userEvent.setup()
    renderWithProviders(<Sidebar isOpen={true} onToggle={vi.fn()} />)
    
    await user.click(screen.getByText('Appointments'))
    await waitFor(() => {
      expect(window.location.pathname).toBe('/dashboard/appointments')
    })
  })

  it('shows profile section for admin users', () => {
    vi.mocked(authStore.useAuthStore).mockReturnValue({
      user: { ...mockUser, role: 'HOSPITAL_ADMIN' },
      setUser: vi.fn(),
    })
    
    renderWithProviders(<Sidebar isOpen={true} onToggle={vi.fn()} />)
    expect(screen.getByText(mockUser.email)).toBeInTheDocument()
  })

  it('hides profile section for non-admin users', () => {
    renderWithProviders(<Sidebar isOpen={true} onToggle={vi.fn()} />)
    expect(screen.queryByText(mockUser.email)).not.toBeInTheDocument()
  })
})
