/**
 * Table Component — Complete Test Suite
 * Tests: empty state, column rendering, row rendering, custom render, getRowKey
 */
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Table } from '@/components/ui/Table'

// Mock EmptyState to isolate Table tests
vi.mock('@/components/common/EmptyState', () => ({
  EmptyState: ({ title, message }) => (
    <div data-testid="empty-state">
      <p>{title}</p>
      <p>{message}</p>
    </div>
  ),
}))

const COLUMNS = [
  { key: 'name', header: 'Name' },
  { key: 'email', header: 'Email' },
  { key: 'role', header: 'Role' },
]

const ROWS = [
  { id: 1, name: 'Alice', email: 'alice@test.com', role: 'DOCTOR' },
  { id: 2, name: 'Bob', email: 'bob@test.com', role: 'NURSE' },
  { id: 3, name: 'Charlie', email: 'charlie@test.com', role: 'ADMIN' },
]

describe('Table Component', () => {
  // ── Empty State Tests ─────────────────────────────────────────────────────────
  describe('Empty State', () => {
    it('renders EmptyState when rows is empty', () => {
      render(<Table columns={COLUMNS} rows={[]} />)
      expect(screen.getByTestId('empty-state')).toBeInTheDocument()
    })

    it('shows default empty title', () => {
      render(<Table columns={COLUMNS} rows={[]} />)
      expect(screen.getByText('No records found')).toBeInTheDocument()
    })

    it('shows custom emptyTitle', () => {
      render(<Table columns={COLUMNS} rows={[]} emptyTitle="No patients" />)
      expect(screen.getByText('No patients')).toBeInTheDocument()
    })

    it('shows custom emptyMessage', () => {
      render(<Table columns={COLUMNS} rows={[]} emptyMessage="Try a different filter" />)
      expect(screen.getByText('Try a different filter')).toBeInTheDocument()
    })

    it('renders EmptyState when rows is undefined (default)', () => {
      render(<Table columns={COLUMNS} />)
      expect(screen.getByTestId('empty-state')).toBeInTheDocument()
    })
  })

  // ── Column Header Tests ───────────────────────────────────────────────────────
  describe('Column Headers', () => {
    it('renders all column headers', () => {
      render(<Table columns={COLUMNS} rows={ROWS} />)
      expect(screen.getByText('Name')).toBeInTheDocument()
      expect(screen.getByText('Email')).toBeInTheDocument()
      expect(screen.getByText('Role')).toBeInTheDocument()
    })

    it('renders correct number of th elements', () => {
      render(<Table columns={COLUMNS} rows={ROWS} />)
      const headers = document.querySelectorAll('th')
      expect(headers).toHaveLength(3)
    })

    it('applies headerClassName to th', () => {
      const cols = [{ key: 'name', header: 'Name', headerClassName: 'text-right' }]
      render(<Table columns={cols} rows={[{ id: 1, name: 'Alice' }]} />)
      expect(document.querySelector('th').className).toContain('text-right')
    })
  })

  // ── Row Rendering Tests ───────────────────────────────────────────────────────
  describe('Row Rendering', () => {
    it('renders correct number of rows', () => {
      render(<Table columns={COLUMNS} rows={ROWS} />)
      const rows = document.querySelectorAll('tbody tr')
      expect(rows).toHaveLength(3)
    })

    it('renders cell values from row data', () => {
      render(<Table columns={COLUMNS} rows={ROWS} />)
      expect(screen.getByText('Alice')).toBeInTheDocument()
      expect(screen.getByText('alice@test.com')).toBeInTheDocument()
      expect(screen.getByText('DOCTOR')).toBeInTheDocument()
    })

    it('renders all rows data correctly', () => {
      render(<Table columns={COLUMNS} rows={ROWS} />)
      ROWS.forEach((row) => {
        expect(screen.getByText(row.name)).toBeInTheDocument()
        expect(screen.getByText(row.email)).toBeInTheDocument()
      })
    })
  })

  // ── Custom Render Tests ───────────────────────────────────────────────────────
  describe('Custom Column Render', () => {
    it('uses render function when provided', () => {
      const cols = [
        { key: 'name', header: 'Name' },
        {
          key: 'status',
          header: 'Status',
          render: (row) => <span data-testid={`status-${row.id}`}>{row.status}</span>,
        },
      ]
      const rows = [{ id: 1, name: 'Alice', status: 'ACTIVE' }]
      render(<Table columns={cols} rows={rows} />)
      expect(screen.getByTestId('status-1')).toHaveTextContent('ACTIVE')
    })

    it('passes row and index to render function', () => {
      const renderFn = vi.fn((row, index) => <span>{`${row.name}-${index}`}</span>)
      const cols = [{ key: 'name', header: 'Name', render: renderFn }]
      render(<Table columns={cols} rows={[{ id: 1, name: 'Alice' }]} />)
      expect(renderFn).toHaveBeenCalledWith({ id: 1, name: 'Alice' }, 0)
    })

    it('applies column className to td', () => {
      const cols = [{ key: 'name', header: 'Name', className: 'font-bold' }]
      render(<Table columns={cols} rows={[{ id: 1, name: 'Alice' }]} />)
      expect(document.querySelector('td').className).toContain('font-bold')
    })
  })

  // ── Row Key Tests ─────────────────────────────────────────────────────────────
  describe('Row Keys', () => {
    it('uses row.id as key by default', () => {
      render(<Table columns={COLUMNS} rows={ROWS} />)
      // No duplicate key warnings = test passes
      expect(document.querySelectorAll('tbody tr')).toHaveLength(3)
    })

    it('uses getRowKey function when provided', () => {
      const getRowKey = vi.fn((row) => `key-${row.id}`)
      render(<Table columns={COLUMNS} rows={ROWS} getRowKey={getRowKey} />)
      expect(getRowKey).toHaveBeenCalledTimes(3)
    })

    it('uses index as fallback when row has no id', () => {
      const rowsNoId = [{ name: 'Alice' }, { name: 'Bob' }]
      render(<Table columns={[{ key: 'name', header: 'Name' }]} rows={rowsNoId} />)
      expect(document.querySelectorAll('tbody tr')).toHaveLength(2)
    })
  })

  // ── Overflow / Responsiveness Tests ──────────────────────────────────────────
  describe('Overflow Wrapper', () => {
    it('wraps table in overflow-x-auto div', () => {
      render(<Table columns={COLUMNS} rows={ROWS} />)
      const wrapper = document.querySelector('.overflow-x-auto')
      expect(wrapper).toBeInTheDocument()
    })
  })

  // ── Edge Cases ────────────────────────────────────────────────────────────────
  describe('Edge Cases', () => {
    it('renders single row correctly', () => {
      render(<Table columns={COLUMNS} rows={[ROWS[0]]} />)
      expect(document.querySelectorAll('tbody tr')).toHaveLength(1)
    })

    it('renders 100 rows without crashing', () => {
      const bigRows = Array.from({ length: 100 }, (_, i) => ({
        id: i,
        name: `User ${i}`,
        email: `user${i}@test.com`,
        role: 'PATIENT',
      }))
      render(<Table columns={COLUMNS} rows={bigRows} />)
      expect(document.querySelectorAll('tbody tr')).toHaveLength(100)
    })

    it('handles null cell values gracefully', () => {
      const rows = [{ id: 1, name: null, email: undefined, role: '' }]
      render(<Table columns={COLUMNS} rows={rows} />)
      expect(document.querySelectorAll('tbody tr')).toHaveLength(1)
    })
  })
})
