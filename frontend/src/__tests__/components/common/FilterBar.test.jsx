/**
 * FilterBar Component — Complete Test Suite
 * Tests: search input, filter dropdown, date filter, combinations, accessibility
 */
import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { FilterBar } from '@/components/common/FilterBar'

const FILTER_OPTIONS = [
  { label: 'All', value: '' },
  { label: 'Booked', value: 'BOOKED' },
  { label: 'Confirmed', value: 'CONFIRMED' },
  { label: 'Completed', value: 'COMPLETED' },
]

describe('FilterBar Component', () => {
  // ── Render Tests ──────────────────────────────────────────────────────────────
  describe('Rendering', () => {
    it('renders nothing when no props provided', () => {
      const { container } = render(<FilterBar />)
      // Should render the outer div but no inputs
      expect(container.querySelector('input')).not.toBeInTheDocument()
      expect(container.querySelector('select')).not.toBeInTheDocument()
    })

    it('renders search input when onSearchChange is provided', () => {
      render(<FilterBar onSearchChange={vi.fn()} searchTerm="" />)
      expect(screen.getByRole('textbox')).toBeInTheDocument()
    })

    it('renders filter dropdown when onFilterChange and filterOptions are provided', () => {
      render(
        <FilterBar
          onFilterChange={vi.fn()}
          filterOptions={FILTER_OPTIONS}
          currentFilter=""
        />
      )
      expect(screen.getByRole('combobox')).toBeInTheDocument()
    })

    it('renders date input when onDateChange is provided', () => {
      render(<FilterBar onDateChange={vi.fn()} dateFilter="" />)
      expect(document.querySelector('input[type="date"]')).toBeInTheDocument()
    })

    it('renders all three controls together', () => {
      render(
        <FilterBar
          searchTerm=""
          onSearchChange={vi.fn()}
          filterOptions={FILTER_OPTIONS}
          currentFilter=""
          onFilterChange={vi.fn()}
          dateFilter=""
          onDateChange={vi.fn()}
        />
      )
      expect(screen.getByRole('textbox')).toBeInTheDocument()
      expect(screen.getByRole('combobox')).toBeInTheDocument()
      expect(document.querySelector('input[type="date"]')).toBeInTheDocument()
    })
  })

  // ── Search Input Tests ────────────────────────────────────────────────────────
  describe('Search Input', () => {
    it('displays current searchTerm value', () => {
      render(<FilterBar searchTerm="alice" onSearchChange={vi.fn()} />)
      expect(screen.getByRole('textbox')).toHaveValue('alice')
    })

    it('calls onSearchChange when user types', async () => {
      const onSearchChange = vi.fn()
      const user = userEvent.setup()
      render(<FilterBar searchTerm="" onSearchChange={onSearchChange} />)
      await user.type(screen.getByRole('textbox'), 'bob')
      expect(onSearchChange).toHaveBeenCalled()
    })

    it('calls onSearchChange with new value on each keystroke', async () => {
      const onSearchChange = vi.fn()
      const user = userEvent.setup()
      render(<FilterBar searchTerm="" onSearchChange={onSearchChange} />)
      await user.type(screen.getByRole('textbox'), 'a')
      expect(onSearchChange).toHaveBeenLastCalledWith('a')
    })

    it('uses default placeholder "Search..."', () => {
      render(<FilterBar searchTerm="" onSearchChange={vi.fn()} />)
      expect(screen.getByPlaceholderText('Search...')).toBeInTheDocument()
    })

    it('uses custom searchPlaceholder', () => {
      render(
        <FilterBar
          searchTerm=""
          onSearchChange={vi.fn()}
          searchPlaceholder="Search patients..."
        />
      )
      expect(screen.getByPlaceholderText('Search patients...')).toBeInTheDocument()
    })

    it('renders search icon', () => {
      render(<FilterBar searchTerm="" onSearchChange={vi.fn()} />)
      // Search icon is an SVG inside the relative div
      expect(document.querySelector('svg')).toBeInTheDocument()
    })

    it('clears search when value set to empty', () => {
      const { rerender } = render(<FilterBar searchTerm="alice" onSearchChange={vi.fn()} />)
      rerender(<FilterBar searchTerm="" onSearchChange={vi.fn()} />)
      expect(screen.getByRole('textbox')).toHaveValue('')
    })
  })

  // ── Filter Dropdown Tests ─────────────────────────────────────────────────────
  describe('Filter Dropdown', () => {
    it('renders all filter options', () => {
      render(
        <FilterBar
          filterOptions={FILTER_OPTIONS}
          currentFilter=""
          onFilterChange={vi.fn()}
        />
      )
      FILTER_OPTIONS.forEach((opt) => {
        expect(screen.getByRole('option', { name: opt.label })).toBeInTheDocument()
      })
    })

    it('shows current filter as selected', () => {
      render(
        <FilterBar
          filterOptions={FILTER_OPTIONS}
          currentFilter="BOOKED"
          onFilterChange={vi.fn()}
        />
      )
      expect(screen.getByRole('combobox')).toHaveValue('BOOKED')
    })

    it('calls onFilterChange when selection changes', async () => {
      const onFilterChange = vi.fn()
      const user = userEvent.setup()
      render(
        <FilterBar
          filterOptions={FILTER_OPTIONS}
          currentFilter=""
          onFilterChange={onFilterChange}
        />
      )
      await user.selectOptions(screen.getByRole('combobox'), 'CONFIRMED')
      expect(onFilterChange).toHaveBeenCalledWith('CONFIRMED')
    })

    it('does not render dropdown when filterOptions is empty', () => {
      render(
        <FilterBar
          filterOptions={[]}
          currentFilter=""
          onFilterChange={vi.fn()}
        />
      )
      expect(screen.queryByRole('combobox')).not.toBeInTheDocument()
    })
  })

  // ── Date Filter Tests ─────────────────────────────────────────────────────────
  describe('Date Filter', () => {
    it('displays current dateFilter value', () => {
      render(<FilterBar dateFilter="2026-05-01" onDateChange={vi.fn()} />)
      expect(document.querySelector('input[type="date"]')).toHaveValue('2026-05-01')
    })

    it('calls onDateChange when date changes', () => {
      const onDateChange = vi.fn()
      render(<FilterBar dateFilter="" onDateChange={onDateChange} />)
      fireEvent.change(document.querySelector('input[type="date"]'), {
        target: { value: '2026-06-15' },
      })
      expect(onDateChange).toHaveBeenCalledWith('2026-06-15')
    })
  })

  // ── Accessibility Tests ───────────────────────────────────────────────────────
  describe('Accessibility', () => {
    it('search input is focusable', async () => {
      const user = userEvent.setup()
      render(<FilterBar searchTerm="" onSearchChange={vi.fn()} />)
      await user.tab()
      expect(screen.getByRole('textbox')).toHaveFocus()
    })

    it('filter dropdown is keyboard accessible', async () => {
      const user = userEvent.setup()
      render(
        <FilterBar
          filterOptions={FILTER_OPTIONS}
          currentFilter=""
          onFilterChange={vi.fn()}
        />
      )
      await user.tab()
      expect(screen.getByRole('combobox')).toHaveFocus()
    })
  })
})
