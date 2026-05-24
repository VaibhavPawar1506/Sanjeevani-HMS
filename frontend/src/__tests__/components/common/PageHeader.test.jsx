/**
 * PageHeader & EmptyState Components — Complete Test Suite
 */
import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { PageHeader } from '@/components/common/PageHeader'
import { EmptyState } from '@/components/common/EmptyState'

describe('PageHeader Component', () => {
  describe('Rendering', () => {
    it('renders title', () => {
      render(<PageHeader title="Dashboard" />)
      expect(screen.getByText('Dashboard')).toBeInTheDocument()
    })

    it('renders title as h1', () => {
      render(<PageHeader title="My Page" />)
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('My Page')
    })

    it('renders subtitle when provided', () => {
      render(<PageHeader title="Dashboard" subtitle="Hospital overview" />)
      expect(screen.getByText('Hospital overview')).toBeInTheDocument()
    })

    it('does not render subtitle when not provided', () => {
      render(<PageHeader title="Dashboard" />)
      expect(screen.queryByText('Hospital overview')).not.toBeInTheDocument()
    })

    it('renders actions when provided', () => {
      render(
        <PageHeader
          title="Dashboard"
          actions={<button>Add Patient</button>}
        />
      )
      expect(screen.getByRole('button', { name: 'Add Patient' })).toBeInTheDocument()
    })

    it('does not render actions section when not provided', () => {
      render(<PageHeader title="Dashboard" />)
      expect(screen.queryByRole('button')).not.toBeInTheDocument()
    })

    it('renders multiple action buttons', () => {
      render(
        <PageHeader
          title="Dashboard"
          actions={
            <>
              <button>Export</button>
              <button>Import</button>
              <button>Refresh</button>
            </>
          }
        />
      )
      expect(screen.getByRole('button', { name: 'Export' })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Import' })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Refresh' })).toBeInTheDocument()
    })
  })

  describe('Action Interactivity', () => {
    it('action buttons are clickable', () => {
      const onClick = vi.fn()
      render(
        <PageHeader
          title="Dashboard"
          actions={<button onClick={onClick}>Click Me</button>}
        />
      )
      fireEvent.click(screen.getByRole('button', { name: 'Click Me' }))
      expect(onClick).toHaveBeenCalledTimes(1)
    })
  })

  describe('Edge Cases', () => {
    it('handles empty string title', () => {
      render(<PageHeader title="" />)
      expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument()
    })

    it('handles very long title', () => {
      const longTitle = 'A'.repeat(100)
      render(<PageHeader title={longTitle} />)
      expect(screen.getByText(longTitle)).toBeInTheDocument()
    })
  })
})

describe('EmptyState Component', () => {
  describe('Rendering', () => {
    it('renders default title', () => {
      render(<EmptyState />)
      expect(screen.getByText('No results found')).toBeInTheDocument()
    })

    it('renders default message', () => {
      render(<EmptyState />)
      expect(screen.getByText('Try adjusting your filters or search terms.')).toBeInTheDocument()
    })

    it('renders custom title', () => {
      render(<EmptyState title="No patients found" />)
      expect(screen.getByText('No patients found')).toBeInTheDocument()
    })

    it('renders custom message', () => {
      render(<EmptyState message="Add a patient to get started" />)
      expect(screen.getByText('Add a patient to get started')).toBeInTheDocument()
    })

    it('renders action when provided', () => {
      render(<EmptyState action={<button>Add Patient</button>} />)
      expect(screen.getByRole('button', { name: 'Add Patient' })).toBeInTheDocument()
    })

    it('does not render action when not provided', () => {
      render(<EmptyState />)
      expect(screen.queryByRole('button')).not.toBeInTheDocument()
    })

    it('renders default FolderOpen icon', () => {
      const { container } = render(<EmptyState />)
      expect(container.querySelector('svg')).toBeInTheDocument()
    })

    it('renders custom icon', () => {
      const CustomIcon = () => <svg data-testid="custom-icon" />
      render(<EmptyState icon={CustomIcon} />)
      expect(screen.getByTestId('custom-icon')).toBeInTheDocument()
    })
  })

  describe('Action Interactivity', () => {
    it('action button is clickable', () => {
      const onClick = vi.fn()
      render(<EmptyState action={<button onClick={onClick}>Retry</button>} />)
      fireEvent.click(screen.getByRole('button', { name: 'Retry' }))
      expect(onClick).toHaveBeenCalledTimes(1)
    })
  })
})
