import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { CriticalActionModal } from '@/components/dashboard/CriticalActionModal'

describe('CriticalActionModal', () => {
  const defaultProps = {
    isOpen: true,
    onClose: vi.fn(),
    onConfirm: vi.fn(),
    title: 'Confirm Action',
    message: 'Are you sure you want to proceed?',
  }

  it('renders when open', () => {
    render(<CriticalActionModal {...defaultProps} />)
    expect(screen.getByText('Confirm Action')).toBeInTheDocument()
    expect(screen.getByText(/are you sure/i)).toBeInTheDocument()
  })

  it('does not render when closed', () => {
    render(<CriticalActionModal {...defaultProps} isOpen={false} />)
    expect(screen.queryByText('Confirm Action')).not.toBeInTheDocument()
  })

  it('calls onConfirm when confirm button clicked', async () => {
    const user = userEvent.setup()
    const onConfirm = vi.fn()
    render(<CriticalActionModal {...defaultProps} onConfirm={onConfirm} />)
    
    await user.click(screen.getByRole('button', { name: /confirm/i }))
    expect(onConfirm).toHaveBeenCalled()
  })

  it('calls onClose when cancel button clicked', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    render(<CriticalActionModal {...defaultProps} onClose={onClose} />)
    
    await user.click(screen.getByRole('button', { name: /cancel/i }))
    expect(onClose).toHaveBeenCalled()
  })

  it('closes on ESC key press', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    render(<CriticalActionModal {...defaultProps} onClose={onClose} />)
    
    await user.keyboard('{Escape}')
    expect(onClose).toHaveBeenCalled()
  })

  it('shows loading state', () => {
    render(<CriticalActionModal {...defaultProps} isLoading={true} />)
    expect(screen.getByRole('button', { name: /confirm/i })).toBeDisabled()
  })

  it('displays danger variant styling', () => {
    render(<CriticalActionModal {...defaultProps} variant="danger" />)
    const confirmButton = screen.getByRole('button', { name: /confirm/i })
    expect(confirmButton).toHaveClass('btn-danger')
  })
})
