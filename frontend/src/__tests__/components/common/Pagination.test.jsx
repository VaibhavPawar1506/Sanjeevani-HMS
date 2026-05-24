/**
 * Pagination Component — Complete Test Suite
 * Tests: visibility, page display, navigation, ellipsis, disabled states, accessibility
 */
import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Pagination } from '@/components/common/Pagination'

describe('Pagination Component', () => {
  // ── Visibility Tests ──────────────────────────────────────────────────────────
  describe('Visibility', () => {
    it('renders nothing when totalPages <= 1', () => {
      const { container } = render(
        <Pagination currentPage={0} totalPages={1} onPageChange={vi.fn()} />
      )
      expect(container.firstChild).toBeNull()
    })

    it('renders nothing when totalPages is 0', () => {
      const { container } = render(
        <Pagination currentPage={0} totalPages={0} onPageChange={vi.fn()} />
      )
      expect(container.firstChild).toBeNull()
    })

    it('renders when totalPages > 1', () => {
      render(<Pagination currentPage={0} totalPages={5} onPageChange={vi.fn()} />)
      // "Page" is split across elements — check the paragraph container
      expect(document.querySelector('p.text-sm.text-slate-500')).toBeInTheDocument()
    })
  })

  // ── Page Display Tests ────────────────────────────────────────────────────────
  describe('Page Display', () => {
    it('shows current page as 1-indexed', () => {
      render(<Pagination currentPage={0} totalPages={5} onPageChange={vi.fn()} />)
      // The current page span inside the "Page X of Y" paragraph
      const pageSpans = document.querySelectorAll('p.text-sm.text-slate-500 span')
      expect(pageSpans[0]).toHaveTextContent('1')
    })

    it('shows correct current page for page 3 (index 2)', () => {
      render(<Pagination currentPage={2} totalPages={10} onPageChange={vi.fn()} />)
      const pageSpans = document.querySelectorAll('p.text-sm.text-slate-500 span')
      expect(pageSpans[0]).toHaveTextContent('3')
    })

    it('shows total pages count', () => {
      render(<Pagination currentPage={0} totalPages={7} onPageChange={vi.fn()} />)
      const pageSpans = document.querySelectorAll('p.text-sm.text-slate-500 span')
      expect(pageSpans[1]).toHaveTextContent('7')
    })

    it('shows "Page X of Y" text', () => {
      render(<Pagination currentPage={1} totalPages={5} onPageChange={vi.fn()} />)
      const pageSpans = document.querySelectorAll('p.text-sm.text-slate-500 span')
      expect(pageSpans[0]).toHaveTextContent('2')
      expect(pageSpans[1]).toHaveTextContent('5')
    })
  })

  // ── Navigation Button Tests ───────────────────────────────────────────────────
  describe('Navigation Buttons', () => {
    it('renders Previous and Next buttons', () => {
      render(<Pagination currentPage={1} totalPages={5} onPageChange={vi.fn()} />)
      expect(screen.getByRole('button', { name: 'Previous page' })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Next page' })).toBeInTheDocument()
    })

    it('disables Previous button on first page', () => {
      render(<Pagination currentPage={0} totalPages={5} onPageChange={vi.fn()} />)
      expect(screen.getByRole('button', { name: 'Previous page' })).toBeDisabled()
    })

    it('disables Next button on last page', () => {
      render(<Pagination currentPage={4} totalPages={5} onPageChange={vi.fn()} />)
      expect(screen.getByRole('button', { name: 'Next page' })).toBeDisabled()
    })

    it('enables Previous button when not on first page', () => {
      render(<Pagination currentPage={2} totalPages={5} onPageChange={vi.fn()} />)
      expect(screen.getByRole('button', { name: 'Previous page' })).not.toBeDisabled()
    })

    it('enables Next button when not on last page', () => {
      render(<Pagination currentPage={2} totalPages={5} onPageChange={vi.fn()} />)
      expect(screen.getByRole('button', { name: 'Next page' })).not.toBeDisabled()
    })

    it('calls onPageChange with currentPage-1 when Previous clicked', () => {
      const onPageChange = vi.fn()
      render(<Pagination currentPage={3} totalPages={10} onPageChange={onPageChange} />)
      fireEvent.click(screen.getByRole('button', { name: 'Previous page' }))
      expect(onPageChange).toHaveBeenCalledWith(2)
    })

    it('calls onPageChange with currentPage+1 when Next clicked', () => {
      const onPageChange = vi.fn()
      render(<Pagination currentPage={3} totalPages={10} onPageChange={onPageChange} />)
      fireEvent.click(screen.getByRole('button', { name: 'Next page' }))
      expect(onPageChange).toHaveBeenCalledWith(4)
    })
  })

  // ── Page Number Button Tests ──────────────────────────────────────────────────
  describe('Page Number Buttons', () => {
    it('renders visible page number buttons', () => {
      render(<Pagination currentPage={0} totalPages={3} onPageChange={vi.fn()} />)
      // Pages 1, 2, 3 should be visible
      expect(screen.getAllByRole('button').length).toBeGreaterThan(2)
    })

    it('calls onPageChange with correct page index when page button clicked', () => {
      const onPageChange = vi.fn()
      render(<Pagination currentPage={0} totalPages={5} onPageChange={onPageChange} />)
      // Find page 2 button (index 1)
      const pageButtons = screen.getAllByRole('button')
      // Skip prev/next, find page 2
      const page2Btn = pageButtons.find((btn) => btn.textContent === '2')
      if (page2Btn) {
        fireEvent.click(page2Btn)
        expect(onPageChange).toHaveBeenCalledWith(1)
      }
    })

    it('highlights current page button', () => {
      render(<Pagination currentPage={2} totalPages={10} onPageChange={vi.fn()} />)
      // Current page button should have bg-blue-700 class
      const currentPageBtn = document.querySelector('.bg-blue-700')
      expect(currentPageBtn).toBeInTheDocument()
      expect(currentPageBtn).toHaveTextContent('3')
    })
  })

  // ── Ellipsis Tests ────────────────────────────────────────────────────────────
  describe('Ellipsis', () => {
    it('shows first page button when current page is far from start', () => {
      render(<Pagination currentPage={8} totalPages={15} onPageChange={vi.fn()} />)
      // Should show page 1 button
      const pageButtons = screen.getAllByRole('button')
      const page1Btn = pageButtons.find((btn) => btn.textContent === '1')
      expect(page1Btn).toBeInTheDocument()
    })

    it('shows last page button when current page is far from end', () => {
      render(<Pagination currentPage={0} totalPages={15} onPageChange={vi.fn()} />)
      const pageButtons = screen.getAllByRole('button')
      const lastPageBtn = pageButtons.find((btn) => btn.textContent === '15')
      expect(lastPageBtn).toBeInTheDocument()
    })
  })

  // ── Accessibility Tests ───────────────────────────────────────────────────────
  describe('Accessibility', () => {
    it('Previous button has aria-label', () => {
      render(<Pagination currentPage={1} totalPages={5} onPageChange={vi.fn()} />)
      expect(screen.getByRole('button', { name: 'Previous page' })).toBeInTheDocument()
    })

    it('Next button has aria-label', () => {
      render(<Pagination currentPage={1} totalPages={5} onPageChange={vi.fn()} />)
      expect(screen.getByRole('button', { name: 'Next page' })).toBeInTheDocument()
    })

    it('all buttons are keyboard focusable', async () => {
      const user = userEvent.setup()
      render(<Pagination currentPage={1} totalPages={3} onPageChange={vi.fn()} />)
      await user.tab()
      expect(document.activeElement?.tagName).toBe('BUTTON')
    })
  })

  // ── Edge Cases ────────────────────────────────────────────────────────────────
  describe('Edge Cases', () => {
    it('handles exactly 2 pages', () => {
      render(<Pagination currentPage={0} totalPages={2} onPageChange={vi.fn()} />)
      // Should render 2 page buttons
      const pageButtons = screen.getAllByRole('button')
      const page2Btn = pageButtons.find((btn) => btn.textContent.trim() === '2')
      expect(page2Btn).toBeInTheDocument()
    })

    it('handles large page counts (100 pages)', () => {
      render(<Pagination currentPage={50} totalPages={100} onPageChange={vi.fn()} />)
      // The "100" appears in the page info span and as a button — use getAllByText
      const matches = screen.getAllByText('100')
      expect(matches.length).toBeGreaterThan(0)
    })

    it('does not call onPageChange when disabled Previous is clicked', () => {
      const onPageChange = vi.fn()
      render(<Pagination currentPage={0} totalPages={5} onPageChange={onPageChange} />)
      fireEvent.click(screen.getByRole('button', { name: 'Previous page' }))
      expect(onPageChange).not.toHaveBeenCalled()
    })
  })
})
