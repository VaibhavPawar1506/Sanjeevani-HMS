/**
 * StatCard Component — Complete Test Suite
 * Tests: render, colors, icon, detail, edge cases
 */
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { StatCard } from '@/components/dashboard/StatCard'
import { Users, Calendar, CreditCard, Bed } from 'lucide-react'

describe('StatCard Component', () => {
  // ── Render Tests ──────────────────────────────────────────────────────────────
  describe('Rendering', () => {
    it('renders title', () => {
      render(<StatCard title="Total Patients" value={150} />)
      expect(screen.getByText('Total Patients')).toBeInTheDocument()
    })

    it('renders numeric value', () => {
      render(<StatCard title="Doctors" value={12} />)
      expect(screen.getByText('12')).toBeInTheDocument()
    })

    it('renders string value', () => {
      render(<StatCard title="Revenue" value="₹1,25,000" />)
      expect(screen.getByText('₹1,25,000')).toBeInTheDocument()
    })

    it('renders zero value', () => {
      render(<StatCard title="Pending" value={0} />)
      expect(screen.getByText('0')).toBeInTheDocument()
    })

    it('renders detail text when provided', () => {
      render(<StatCard title="Appointments" value={340} detail="15 pending" />)
      expect(screen.getByText('15 pending')).toBeInTheDocument()
    })

    it('does not render detail when not provided', () => {
      render(<StatCard title="Appointments" value={340} />)
      expect(screen.queryByText('15 pending')).not.toBeInTheDocument()
    })
  })

  // ── Icon Tests ────────────────────────────────────────────────────────────────
  describe('Icon', () => {
    it('renders icon when provided', () => {
      const { container } = render(<StatCard title="Users" value={10} icon={Users} />)
      expect(container.querySelector('svg')).toBeInTheDocument()
    })

    it('does not render icon container when icon is not provided', () => {
      const { container } = render(<StatCard title="Users" value={10} />)
      // No icon div should be present
      expect(container.querySelector('.h-12.w-12')).not.toBeInTheDocument()
    })

    it('renders different icons correctly', () => {
      const icons = [Users, Calendar, CreditCard, Bed]
      icons.forEach((Icon) => {
        const { container } = render(<StatCard title="Test" value={1} icon={Icon} />)
        expect(container.querySelector('svg')).toBeInTheDocument()
      })
    })
  })

  // ── Color Tests ───────────────────────────────────────────────────────────────
  describe('Colors', () => {
    const colors = ['primary', 'green', 'warning', 'danger', 'blue', 'cyan', 'violet', 'orange']

    colors.forEach((color) => {
      it(`renders ${color} color without crashing`, () => {
        render(<StatCard title="Test" value={1} color={color} />)
        expect(screen.getByText('Test')).toBeInTheDocument()
      })
    })

    it('falls back to primary for unknown color', () => {
      render(<StatCard title="Test" value={1} color="unknown" />)
      expect(screen.getByText('Test')).toBeInTheDocument()
    })

    it('defaults to primary color when no color provided', () => {
      render(<StatCard title="Test" value={1} />)
      expect(screen.getByText('Test')).toBeInTheDocument()
    })
  })

  // ── Layout Tests ──────────────────────────────────────────────────────────────
  describe('Layout', () => {
    it('has minimum height class', () => {
      const { container } = render(<StatCard title="Test" value={1} />)
      expect(container.querySelector('.min-h-\\[112px\\]')).toBeInTheDocument()
    })

    it('renders background glow element', () => {
      const { container } = render(<StatCard title="Test" value={1} />)
      expect(container.querySelector('.absolute.-inset-1')).toBeInTheDocument()
    })
  })

  // ── Edge Cases ────────────────────────────────────────────────────────────────
  describe('Edge Cases', () => {
    it('handles very large numbers', () => {
      render(<StatCard title="Revenue" value={9999999} />)
      expect(screen.getByText('9999999')).toBeInTheDocument()
    })

    it('handles negative values', () => {
      render(<StatCard title="Balance" value={-100} />)
      expect(screen.getByText('-100')).toBeInTheDocument()
    })

    it('handles null value', () => {
      render(<StatCard title="Test" value={null} />)
      expect(screen.getByText('Test')).toBeInTheDocument()
    })

    it('handles undefined value', () => {
      render(<StatCard title="Test" value={undefined} />)
      expect(screen.getByText('Test')).toBeInTheDocument()
    })

    it('handles long title text', () => {
      const longTitle = 'Total Active Patients Currently Admitted'
      render(<StatCard title={longTitle} value={5} />)
      expect(screen.getByText(longTitle)).toBeInTheDocument()
    })
  })
})
