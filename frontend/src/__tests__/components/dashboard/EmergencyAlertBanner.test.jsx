import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { EmergencyAlertBanner } from '@/components/dashboard/EmergencyAlertBanner'

describe('EmergencyAlertBanner', () => {
  it('renders alert message', () => {
    render(<EmergencyAlertBanner message="Emergency alert!" />)
    expect(screen.getByText(/emergency alert!/i)).toBeInTheDocument()
  })

  it('does not render when no message', () => {
    const { container } = render(<EmergencyAlertBanner message="" />)
    expect(container.firstChild).toBeNull()
  })

  it('shows dismiss button', () => {
    render(<EmergencyAlertBanner message="Alert" onDismiss={vi.fn()} />)
    expect(screen.getByRole('button', { name: /dismiss/i })).toBeInTheDocument()
  })

  it('calls onDismiss when dismiss clicked', async () => {
    const user = userEvent.setup()
    const onDismiss = vi.fn()
    render(<EmergencyAlertBanner message="Alert" onDismiss={onDismiss} />)
    
    await user.click(screen.getByRole('button', { name: /dismiss/i }))
    expect(onDismiss).toHaveBeenCalled()
  })

  it('displays severity levels', () => {
    const { rerender } = render(
      <EmergencyAlertBanner message="Critical" severity="critical" />
    )
    expect(screen.getByText(/critical/i)).toBeInTheDocument()
    
    rerender(<EmergencyAlertBanner message="Warning" severity="warning" />)
    expect(screen.getByText(/warning/i)).toBeInTheDocument()
  })
})
