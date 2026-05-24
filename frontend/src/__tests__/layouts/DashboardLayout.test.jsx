import { describe, it, expect, vi } from 'vitest'
import { renderWithProviders } from '@/__tests__/utils/renderWithProviders'
import { screen } from '@testing-library/react'
import { DashboardLayout } from '@/layouts/DashboardLayout'
import * as authStore from '@/store/authStore'

vi.mock('@/store/authStore')

describe('DashboardLayout', () => {
  beforeEach(() => {
    vi.mocked(authStore.useAuthStore).mockReturnValue({
      user: { fullName: 'Test User', role: 'DOCTOR' },
      logout: vi.fn(),
    })
  })

  it('renders children content', () => {
    renderWithProviders(
      <DashboardLayout>
        <div>Test Content</div>
      </DashboardLayout>
    )
    expect(screen.getByText('Test Content')).toBeInTheDocument()
  })

  it('renders header component', () => {
    renderWithProviders(
      <DashboardLayout>
        <div>Content</div>
      </DashboardLayout>
    )
    expect(screen.getByLabelText(/toggle navigation/i)).toBeInTheDocument()
  })
})
