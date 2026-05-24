import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { StatusBadge } from '@/components/common/StatusBadge'

describe('StatusBadge', () => {
  it('renders status text', () => {
    render(<StatusBadge status="ACTIVE" />)
    expect(screen.getByText('Active')).toBeInTheDocument()
  })

  it('formats underscored status', () => {
    render(<StatusBadge status="IN_PROGRESS" />)
    expect(screen.getByText('In Progress')).toBeInTheDocument()
  })

  it('handles null status', () => {
    render(<StatusBadge status={null} />)
    expect(screen.getByText('-')).toBeInTheDocument()
  })

  it('handles undefined status', () => {
    render(<StatusBadge status={undefined} />)
    expect(screen.getByText('-')).toBeInTheDocument()
  })

  it('capitalizes first letter of each word', () => {
    render(<StatusBadge status="pending_approval" />)
    expect(screen.getByText('Pending Approval')).toBeInTheDocument()
  })
})
