/**
 * Badge & StatusBadge Component — Complete Test Suite
 */
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Badge } from '@/components/ui/Badge'
import { StatusBadge } from '@/components/common/StatusBadge'

describe('Badge Component', () => {
  describe('Rendering', () => {
    it('renders children text', () => {
      render(<Badge>Active</Badge>)
      expect(screen.getByText('Active')).toBeInTheDocument()
    })

    it('renders as a span element', () => {
      render(<Badge>Test</Badge>)
      expect(screen.getByText('Test').tagName).toBe('SPAN')
    })
  })

  describe('Tones', () => {
    const tones = [
      { tone: 'slate', expectedClass: 'bg-slate-100' },
      { tone: 'blue', expectedClass: 'bg-blue-50' },
      { tone: 'green', expectedClass: 'bg-emerald-50' },
      { tone: 'amber', expectedClass: 'bg-amber-50' },
      { tone: 'red', expectedClass: 'bg-red-50' },
    ]

    tones.forEach(({ tone, expectedClass }) => {
      it(`applies ${tone} tone class`, () => {
        render(<Badge tone={tone}>{tone}</Badge>)
        expect(screen.getByText(tone).className).toContain(expectedClass)
      })
    })

    it('defaults to slate tone when no tone provided', () => {
      render(<Badge>Default</Badge>)
      expect(screen.getByText('Default').className).toContain('bg-slate-100')
    })

    it('falls back to slate for unknown tone', () => {
      render(<Badge tone="unknown">Unknown</Badge>)
      expect(screen.getByText('Unknown').className).toContain('bg-slate-100')
    })
  })

  describe('Custom className', () => {
    it('merges custom className', () => {
      render(<Badge className="custom-badge">Custom</Badge>)
      expect(screen.getByText('Custom').className).toContain('custom-badge')
    })
  })
})

describe('StatusBadge Component', () => {
  describe('Status Rendering', () => {
    const statuses = [
      'BOOKED', 'CONFIRMED', 'COMPLETED', 'CANCELLED',
      'PENDING', 'PAID', 'ADMITTED', 'DISCHARGED',
      'AVAILABLE', 'OCCUPIED', 'MAINTENANCE',
      'REQUESTED', 'SAMPLE_COLLECTED', 'IN_PROGRESS',
      'LOW', 'MEDIUM', 'HIGH',
    ]

    statuses.forEach((status) => {
      it(`renders ${status} status with formatted label`, () => {
        render(<StatusBadge status={status} />)
        const expected = status.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, c => c.toUpperCase())
        expect(screen.getByText(expected)).toBeInTheDocument()
      })
    })

    it('renders dash for undefined status', () => {
      render(<StatusBadge status={undefined} />)
      expect(screen.getByText('-')).toBeInTheDocument()
    })

    it('renders dash for null status', () => {
      render(<StatusBadge status={null} />)
      expect(screen.getByText('-')).toBeInTheDocument()
    })

    it('renders dash for empty string status', () => {
      render(<StatusBadge status="" />)
      expect(screen.getByText('-')).toBeInTheDocument()
    })

    it('applies correct color class for BOOKED', () => {
      render(<StatusBadge status="BOOKED" />)
      const badge = screen.getByText('Booked')
      expect(badge.className).toContain('bg-blue-50')
    })

    it('applies correct color class for COMPLETED', () => {
      render(<StatusBadge status="COMPLETED" />)
      const badge = screen.getByText('Completed')
      expect(badge.className).toContain('bg-emerald-50')
    })

    it('applies correct color class for CANCELLED', () => {
      render(<StatusBadge status="CANCELLED" />)
      const badge = screen.getByText('Cancelled')
      expect(badge.className).toContain('bg-red-50')
    })

    it('applies fallback class for unknown status', () => {
      render(<StatusBadge status="UNKNOWN_STATUS" />)
      const badge = screen.getByText('Unknown Status')
      expect(badge.className).toContain('bg-slate-100')
    })
  })

  describe('Label Formatting', () => {
    it('converts underscores to spaces', () => {
      render(<StatusBadge status="SAMPLE_COLLECTED" />)
      expect(screen.getByText('Sample Collected')).toBeInTheDocument()
    })

    it('capitalizes each word', () => {
      render(<StatusBadge status="IN_PROGRESS" />)
      expect(screen.getByText('In Progress')).toBeInTheDocument()
    })
  })
})
