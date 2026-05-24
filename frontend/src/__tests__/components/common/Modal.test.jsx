/**
 * Modal Component — Complete Test Suite
 * Tests: open/close, Escape key, backdrop click, sizes, footer, scroll lock, animation
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Modal } from '@/components/common/Modal'

describe('Modal Component', () => {
  // ── Visibility Tests ──────────────────────────────────────────────────────────
  describe('Visibility', () => {
    it('renders nothing when isOpen=false', () => {
      render(<Modal isOpen={false} onClose={vi.fn()} title="Test">Content</Modal>)
      expect(screen.queryByText('Test')).not.toBeInTheDocument()
      expect(screen.queryByText('Content')).not.toBeInTheDocument()
    })

    it('renders when isOpen=true', () => {
      render(<Modal isOpen={true} onClose={vi.fn()} title="Test Modal">Content</Modal>)
      expect(screen.getByText('Test Modal')).toBeInTheDocument()
      expect(screen.getByText('Content')).toBeInTheDocument()
    })

    it('shows and hides on isOpen toggle', () => {
      const { rerender } = render(
        <Modal isOpen={false} onClose={vi.fn()} title="Toggle">Body</Modal>
      )
      expect(screen.queryByText('Toggle')).not.toBeInTheDocument()

      rerender(<Modal isOpen={true} onClose={vi.fn()} title="Toggle">Body</Modal>)
      expect(screen.getByText('Toggle')).toBeInTheDocument()

      rerender(<Modal isOpen={false} onClose={vi.fn()} title="Toggle">Body</Modal>)
      expect(screen.queryByText('Toggle')).not.toBeInTheDocument()
    })
  })

  // ── Close Behavior Tests ──────────────────────────────────────────────────────
  describe('Close Behavior', () => {
    it('calls onClose when X button is clicked', () => {
      const onClose = vi.fn()
      render(<Modal isOpen={true} onClose={onClose} title="Close Test">Body</Modal>)
      fireEvent.click(screen.getByRole('button', { name: 'Close modal' }))
      expect(onClose).toHaveBeenCalledTimes(1)
    })

    it('calls onClose when backdrop is clicked', () => {
      const onClose = vi.fn()
      render(<Modal isOpen={true} onClose={onClose} title="Backdrop">Body</Modal>)
      // The backdrop is the absolute div behind the modal
      const backdrop = document.querySelector('.absolute.inset-0')
      fireEvent.click(backdrop)
      expect(onClose).toHaveBeenCalledTimes(1)
    })

    it('calls onClose when Escape key is pressed', () => {
      const onClose = vi.fn()
      render(<Modal isOpen={true} onClose={onClose} title="Escape">Body</Modal>)
      fireEvent.keyDown(document, { key: 'Escape' })
      expect(onClose).toHaveBeenCalledTimes(1)
    })

    it('does NOT call onClose on non-Escape key press', () => {
      const onClose = vi.fn()
      render(<Modal isOpen={true} onClose={onClose} title="Keys">Body</Modal>)
      fireEvent.keyDown(document, { key: 'Enter' })
      fireEvent.keyDown(document, { key: 'Tab' })
      fireEvent.keyDown(document, { key: 'a' })
      expect(onClose).not.toHaveBeenCalled()
    })

    it('does not register Escape listener when modal is closed', () => {
      const onClose = vi.fn()
      render(<Modal isOpen={false} onClose={onClose} title="Closed">Body</Modal>)
      fireEvent.keyDown(document, { key: 'Escape' })
      expect(onClose).not.toHaveBeenCalled()
    })
  })

  // ── Body Scroll Lock Tests ────────────────────────────────────────────────────
  describe('Body Scroll Lock', () => {
    it('sets body overflow to hidden when open', () => {
      render(<Modal isOpen={true} onClose={vi.fn()} title="Scroll">Body</Modal>)
      expect(document.body.style.overflow).toBe('hidden')
    })

    it('restores body overflow on unmount', () => {
      const { unmount } = render(
        <Modal isOpen={true} onClose={vi.fn()} title="Scroll">Body</Modal>
      )
      unmount()
      expect(document.body.style.overflow).toBe('')
    })

    it('restores body overflow when isOpen changes to false', () => {
      const { rerender } = render(
        <Modal isOpen={true} onClose={vi.fn()} title="Scroll">Body</Modal>
      )
      expect(document.body.style.overflow).toBe('hidden')
      rerender(<Modal isOpen={false} onClose={vi.fn()} title="Scroll">Body</Modal>)
      expect(document.body.style.overflow).toBe('')
    })
  })

  // ── Size Tests ────────────────────────────────────────────────────────────────
  describe('Sizes', () => {
    const sizes = [
      { size: 'sm', expectedClass: 'max-w-sm' },
      { size: 'md', expectedClass: 'max-w-md' },
      { size: 'lg', expectedClass: 'max-w-lg' },
      { size: 'xl', expectedClass: 'max-w-xl' },
      { size: '2xl', expectedClass: 'max-w-2xl' },
      { size: '4xl', expectedClass: 'max-w-4xl' },
    ]

    sizes.forEach(({ size, expectedClass }) => {
      it(`applies ${expectedClass} for size="${size}"`, () => {
        render(<Modal isOpen={true} onClose={vi.fn()} title="Size" size={size}>Body</Modal>)
        const modalPanel = document.querySelector(`.${expectedClass}`)
        expect(modalPanel).toBeInTheDocument()
      })
    })

    it('defaults to max-w-md when no size provided', () => {
      render(<Modal isOpen={true} onClose={vi.fn()} title="Default Size">Body</Modal>)
      expect(document.querySelector('.max-w-md')).toBeInTheDocument()
    })
  })

  // ── Footer Tests ──────────────────────────────────────────────────────────────
  describe('Footer', () => {
    it('renders footer when footer prop is provided', () => {
      render(
        <Modal isOpen={true} onClose={vi.fn()} title="Footer" footer={<button>Save</button>}>
          Body
        </Modal>
      )
      expect(screen.getByRole('button', { name: 'Save' })).toBeInTheDocument()
    })

    it('does not render footer section when footer prop is omitted', () => {
      render(<Modal isOpen={true} onClose={vi.fn()} title="No Footer">Body</Modal>)
      // Footer has bg-slate-50 class
      expect(document.querySelector('.bg-slate-50')).not.toBeInTheDocument()
    })
  })

  // ── Title Tests ───────────────────────────────────────────────────────────────
  describe('Title', () => {
    it('renders title text', () => {
      render(<Modal isOpen={true} onClose={vi.fn()} title="My Modal Title">Body</Modal>)
      expect(screen.getByText('My Modal Title')).toBeInTheDocument()
    })

    it('renders title as h2', () => {
      render(<Modal isOpen={true} onClose={vi.fn()} title="H2 Title">Body</Modal>)
      expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('H2 Title')
    })
  })

  // ── Accessibility Tests ───────────────────────────────────────────────────────
  describe('Accessibility', () => {
    it('close button has aria-label', () => {
      render(<Modal isOpen={true} onClose={vi.fn()} title="A11y">Body</Modal>)
      expect(screen.getByRole('button', { name: 'Close modal' })).toBeInTheDocument()
    })

    it('modal is in the DOM when open (not hidden)', () => {
      render(<Modal isOpen={true} onClose={vi.fn()} title="Visible">Body</Modal>)
      expect(screen.getByText('Body')).toBeVisible()
    })
  })

  // ── Event Listener Cleanup Tests ──────────────────────────────────────────────
  describe('Event Listener Cleanup (Memory Leak Prevention)', () => {
    it('removes keydown listener on unmount', () => {
      const removeEventListenerSpy = vi.spyOn(document, 'removeEventListener')
      const { unmount } = render(
        <Modal isOpen={true} onClose={vi.fn()} title="Cleanup">Body</Modal>
      )
      unmount()
      expect(removeEventListenerSpy).toHaveBeenCalledWith('keydown', expect.any(Function))
      removeEventListenerSpy.mockRestore()
    })
  })
})
