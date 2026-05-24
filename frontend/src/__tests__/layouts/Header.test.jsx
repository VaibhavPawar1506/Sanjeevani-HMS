import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderWithProviders } from '@/__tests__/utils/renderWithProviders'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Header } from '@/layouts/Header'
import * as authStore from '@/store/authStore'

vi.mock('@/store/authStore')
vi.mock('@/hooks/useNotifications', () => ({
  useNotifications: () => ({
    notifications: [],
    unreadCount: 0,
    isLoading: false,
    markAsRead: vi.fn(),
  }),
}))

describe('Header', () => {
  const mockUser = {
    fullName: 'Jane Smith',
    email: 'jane@example.com',
    role: 'NURSE',
  }

  beforeEach(() => {
    vi.mocked(authStore.useAuthStore).mockReturnValue({
      user: mockUser,
      logout: vi.fn(),
    })
  })

  it('renders header with page title', () => {
    renderWithProviders(<Header onMenuClick={vi.fn()} />, {
      initialEntries: ['/dashboard'],
    })
    expect(screen.getByText('Dashboard')).toBeInTheDocument()
  })

  it('calls onMenuClick when menu button clicked', async () => {
    const user = userEvent.setup()
    const onMenuClick = vi.fn()
    renderWithProviders(<Header onMenuClick={onMenuClick} />)
    
    await user.click(screen.getByLabelText(/toggle navigation/i))
    expect(onMenuClick).toHaveBeenCalled()
  })

  it('displays user name', () => {
    renderWithProviders(<Header onMenuClick={vi.fn()} />)
    expect(screen.getByText(mockUser.fullName)).toBeInTheDocument()
  })

  it('shows notification bell', () => {
    renderWithProviders(<Header onMenuClick={vi.fn()} />)
    expect(screen.getByLabelText(/notifications/i)).toBeInTheDocument()
  })

  it('opens user dropdown on click', async () => {
    const user = userEvent.setup()
    renderWithProviders(<Header onMenuClick={vi.fn()} />)
    
    await user.click(screen.getByText(mockUser.fullName))
    expect(screen.getByText('Profile Settings')).toBeInTheDocument()
    expect(screen.getByText('Logout')).toBeInTheDocument()
  })

  it('calls logout when logout clicked', async () => {
    const user = userEvent.setup()
    const logout = vi.fn()
    vi.mocked(authStore.useAuthStore).mockReturnValue({
      user: mockUser,
      logout,
    })
    
    renderWithProviders(<Header onMenuClick={vi.fn()} />)
    await user.click(screen.getByText(mockUser.fullName))
    await user.click(screen.getByText('Logout'))
    
    expect(logout).toHaveBeenCalled()
  })
})
