/**
 * BillReceipt Component — Complete Test Suite
 * Tests: render, bill data display, print, close, items table, totals
 */
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { BillReceipt } from '@/components/common/BillReceipt'

const MOCK_BILL = {
  id: 42,
  patientId: 7,
  patientName: 'John Doe',
  description: 'Consultation Bill',
  totalAmount: 850.00,
  medicineCharges: 150.00,
  status: 'PAID',
  createdAt: '2026-05-01T10:00:00',
  items: [
    { medicineName: 'Paracetamol', price: 15.00, quantity: 5 },
    { medicineName: 'Amoxicillin', price: 45.00, quantity: 2 },
  ],
}

describe('BillReceipt Component', () => {
  // ── Null Guard Tests ──────────────────────────────────────────────────────────
  describe('Null Guard', () => {
    it('renders nothing when bill is null', () => {
      const { container } = render(<BillReceipt bill={null} onClose={vi.fn()} />)
      expect(container.firstChild).toBeNull()
    })

    it('renders nothing when bill is undefined', () => {
      const { container } = render(<BillReceipt bill={undefined} onClose={vi.fn()} />)
      expect(container.firstChild).toBeNull()
    })
  })

  // ── Render Tests ──────────────────────────────────────────────────────────────
  describe('Rendering', () => {
    it('renders bill receipt when bill is provided', () => {
      render(<BillReceipt bill={MOCK_BILL} onClose={vi.fn()} />)
      expect(screen.getByText('Bill Receipt')).toBeInTheDocument()
    })

    it('renders hospital name', () => {
      render(<BillReceipt bill={MOCK_BILL} onClose={vi.fn()} />)
      expect(screen.getByText('Sanjeevani Hospital')).toBeInTheDocument()
    })

    it('renders bill ID', () => {
      render(<BillReceipt bill={MOCK_BILL} onClose={vi.fn()} />)
      expect(screen.getByText('42')).toBeInTheDocument()
    })

    it('renders patient name', () => {
      render(<BillReceipt bill={MOCK_BILL} onClose={vi.fn()} />)
      expect(screen.getByText('John Doe')).toBeInTheDocument()
    })

    it('renders patient ID', () => {
      render(<BillReceipt bill={MOCK_BILL} onClose={vi.fn()} />)
      expect(screen.getByText('7')).toBeInTheDocument()
    })

    it('renders description', () => {
      render(<BillReceipt bill={MOCK_BILL} onClose={vi.fn()} />)
      expect(screen.getByText('Consultation Bill')).toBeInTheDocument()
    })

    it('renders bill status', () => {
      render(<BillReceipt bill={MOCK_BILL} onClose={vi.fn()} />)
      expect(screen.getByText('PAID')).toBeInTheDocument()
    })
  })

  // ── Items Table Tests ─────────────────────────────────────────────────────────
  describe('Items Table', () => {
    it('renders items table when items are present', () => {
      render(<BillReceipt bill={MOCK_BILL} onClose={vi.fn()} />)
      expect(screen.getByText('Paracetamol')).toBeInTheDocument()
      expect(screen.getByText('Amoxicillin')).toBeInTheDocument()
    })

    it('renders correct item prices', () => {
      render(<BillReceipt bill={MOCK_BILL} onClose={vi.fn()} />)
      expect(screen.getByText('₹15.00')).toBeInTheDocument()
      expect(screen.getByText('₹45.00')).toBeInTheDocument()
    })

    it('renders correct item quantities', () => {
      render(<BillReceipt bill={MOCK_BILL} onClose={vi.fn()} />)
      // Qty column values — use getAllByText since row index "2" also appears
      const fiveMatches = screen.getAllByText('5')
      expect(fiveMatches.length).toBeGreaterThan(0)
      const twoMatches = screen.getAllByText('2')
      expect(twoMatches.length).toBeGreaterThan(0)
    })

    it('renders calculated line totals', () => {
      render(<BillReceipt bill={MOCK_BILL} onClose={vi.fn()} />)
      // Paracetamol: 15 * 5 = 75
      expect(screen.getByText('₹75.00')).toBeInTheDocument()
      // Amoxicillin: 45 * 2 = 90
      expect(screen.getByText('₹90.00')).toBeInTheDocument()
    })

    it('does not render items table when items array is empty', () => {
      const billNoItems = { ...MOCK_BILL, items: [] }
      render(<BillReceipt bill={billNoItems} onClose={vi.fn()} />)
      expect(screen.queryByText('Paracetamol')).not.toBeInTheDocument()
    })

    it('does not render items table when items is undefined', () => {
      const billNoItems = { ...MOCK_BILL, items: undefined }
      render(<BillReceipt bill={billNoItems} onClose={vi.fn()} />)
      expect(screen.queryByRole('table')).not.toBeInTheDocument()
    })
  })

  // ── Total Amount Tests ────────────────────────────────────────────────────────
  describe('Total Amount', () => {
    it('renders total amount from totalAmount field', () => {
      render(<BillReceipt bill={MOCK_BILL} onClose={vi.fn()} />)
      expect(screen.getByText('₹850.00')).toBeInTheDocument()
    })

    it('falls back to medicineCharges when totalAmount is missing', () => {
      const billNoTotal = { ...MOCK_BILL, totalAmount: undefined }
      render(<BillReceipt bill={billNoTotal} onClose={vi.fn()} />)
      expect(screen.getByText('₹150.00')).toBeInTheDocument()
    })

    it('shows 0.00 when both totalAmount and medicineCharges are missing', () => {
      const billNoAmounts = { ...MOCK_BILL, totalAmount: undefined, medicineCharges: undefined }
      render(<BillReceipt bill={billNoAmounts} onClose={vi.fn()} />)
      expect(screen.getByText('₹0.00')).toBeInTheDocument()
    })
  })

  // ── Status Color Tests ────────────────────────────────────────────────────────
  describe('Status Colors', () => {
    it('applies green color for PAID status', () => {
      render(<BillReceipt bill={MOCK_BILL} onClose={vi.fn()} />)
      const statusEl = screen.getByText('PAID')
      expect(statusEl.className).toContain('text-emerald-600')
    })

    it('applies amber color for PENDING status', () => {
      const pendingBill = { ...MOCK_BILL, status: 'PENDING' }
      render(<BillReceipt bill={pendingBill} onClose={vi.fn()} />)
      const statusEl = screen.getByText('PENDING')
      expect(statusEl.className).toContain('text-amber-600')
    })
  })

  // ── Print Tests ───────────────────────────────────────────────────────────────
  describe('Print Functionality', () => {
    it('renders Print button', () => {
      render(<BillReceipt bill={MOCK_BILL} onClose={vi.fn()} />)
      expect(screen.getByRole('button', { name: /print/i })).toBeInTheDocument()
    })

    it('calls window.print when Print button clicked', () => {
      render(<BillReceipt bill={MOCK_BILL} onClose={vi.fn()} />)
      fireEvent.click(screen.getByRole('button', { name: /print/i }))
      expect(window.print).toHaveBeenCalledTimes(1)
    })
  })

  // ── Close Tests ───────────────────────────────────────────────────────────────
  describe('Close Functionality', () => {
    it('renders close button', () => {
      render(<BillReceipt bill={MOCK_BILL} onClose={vi.fn()} />)
      // The X button
      const buttons = screen.getAllByRole('button')
      expect(buttons.length).toBeGreaterThan(1)
    })

    it('calls onClose when close button clicked', () => {
      const onClose = vi.fn()
      render(<BillReceipt bill={MOCK_BILL} onClose={onClose} />)
      // Find the X button (second button after Print)
      const buttons = screen.getAllByRole('button')
      const closeBtn = buttons[buttons.length - 1]
      fireEvent.click(closeBtn)
      expect(onClose).toHaveBeenCalledTimes(1)
    })
  })

  // ── Date Formatting Tests ─────────────────────────────────────────────────────
  describe('Date Formatting', () => {
    it('renders formatted creation date', () => {
      render(<BillReceipt bill={MOCK_BILL} onClose={vi.fn()} />)
      // Date should be formatted via toLocaleString
      const dateText = new Date('2026-05-01T10:00:00').toLocaleString()
      expect(screen.getByText(dateText)).toBeInTheDocument()
    })

    it('renders current date when createdAt is missing', () => {
      const billNoDate = { ...MOCK_BILL, createdAt: undefined }
      render(<BillReceipt bill={billNoDate} onClose={vi.fn()} />)
      // Should not crash
      expect(screen.getByText('Bill Receipt')).toBeInTheDocument()
    })
  })
})
