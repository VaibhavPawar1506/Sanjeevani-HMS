import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderWithProviders } from '@/__tests__/utils/renderWithProviders'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Login } from '@/pages/auth/Login'
import * as authStore from '@/store/authStore'
import * as authAPI from '@/api/auth'

vi.mock('@/store/authStore')
vi.mock('@/api/auth')

describe('Login Page', () => {
  const mockLogin = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(authStore.useAuthStore).mockReturnValue({
      login: mockLogin,
      user: null,
      token: null,
    })
  })

  it('renders login form', () => {
    renderWithProviders(<Login />)
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument()
  })

  it('validates required fields', async () => {
    const user = userEvent.setup()
    renderWithProviders(<Login />)
    
    await user.click(screen.getByRole('button', { name: /sign in/i }))
    
    await waitFor(() => {
      expect(screen.getByLabelText(/email/i)).toBeInvalid()
    })
  })

  it('submits form with valid credentials', async () => {
    const user = userEvent.setup()
    vi.mocked(authAPI.authAPI.login).mockResolvedValue({
      token: 'test-token',
      user: { id: 1, email: 'test@example.com' },
    })
    
    renderWithProviders(<Login />)
    
    await user.type(screen.getByLabelText(/email/i), 'test@example.com')
    await user.type(screen.getByLabelText(/password/i), 'password123')
    await user.click(screen.getByRole('button', { name: /sign in/i }))
    
    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalled()
    })
  })

  it('displays error message on login failure', async () => {
    const user = userEvent.setup()
    vi.mocked(authAPI.authAPI.login).mockRejectedValue(
      new Error('Invalid credentials')
    )
    
    renderWithProviders(<Login />)
    
    await user.type(screen.getByLabelText(/email/i), 'wrong@example.com')
    await user.type(screen.getByLabelText(/password/i), 'wrongpass')
    await user.click(screen.getByRole('button', { name: /sign in/i }))
    
    await waitFor(() => {
      expect(screen.getByText(/invalid credentials/i)).toBeInTheDocument()
    })
  })

  it('disables submit button while loading', async () => {
    const user = userEvent.setup()
    vi.mocked(authAPI.authAPI.login).mockImplementation(
      () => new Promise(resolve => setTimeout(resolve, 1000))
    )
    
    renderWithProviders(<Login />)
    
    await user.type(screen.getByLabelText(/email/i), 'test@example.com')
    await user.type(screen.getByLabelText(/password/i), 'password123')
    await user.click(screen.getByRole('button', { name: /sign in/i }))
    
    expect(screen.getByRole('button', { name: /sign in/i })).toBeDisabled()
  })

  it('handles keyboard navigation', async () => {
    const user = userEvent.setup()
    renderWithProviders(<Login />)
    
    await user.tab()
    expect(screen.getByLabelText(/email/i)).toHaveFocus()
    
    await user.tab()
    expect(screen.getByLabelText(/password/i)).toHaveFocus()
    
    await user.tab()
    expect(screen.getByRole('button', { name: /sign in/i })).toHaveFocus()
  })
})
