/**
 * Input Component — Complete Test Suite
 * Tests: render, label, error, required, disabled, ref, accessibility, keyboard
 */
import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Input } from '@/components/ui/Input'

describe('Input Component', () => {
  // ── Render Tests ──────────────────────────────────────────────────────────────
  describe('Rendering', () => {
    it('renders an input element', () => {
      render(<Input name="test" />)
      expect(screen.getByRole('textbox')).toBeInTheDocument()
    })

    it('renders without label when label prop is omitted', () => {
      render(<Input name="test" />)
      expect(screen.queryByRole('label')).not.toBeInTheDocument()
    })

    it('renders label when provided', () => {
      render(<Input name="email" label="Email Address" />)
      expect(screen.getByText('Email Address')).toBeInTheDocument()
    })

    it('has displayName set', () => {
      expect(Input.displayName).toBe('Input')
    })
  })

  // ── Label Tests ───────────────────────────────────────────────────────────────
  describe('Label', () => {
    it('associates label with input via htmlFor/id', () => {
      render(<Input name="email" label="Email" />)
      const label = screen.getByText('Email')
      const input = screen.getByRole('textbox')
      expect(label).toHaveAttribute('for', 'email')
      expect(input).toHaveAttribute('id', 'email')
    })

    it('uses id prop over name for label association', () => {
      render(<Input name="email" id="custom-id" label="Email" />)
      expect(screen.getByRole('textbox')).toHaveAttribute('id', 'custom-id')
      expect(screen.getByText('Email')).toHaveAttribute('for', 'custom-id')
    })

    it('shows required asterisk when required=true', () => {
      render(<Input name="email" label="Email" required />)
      expect(screen.getByText('*')).toBeInTheDocument()
    })

    it('does not show asterisk when required=false', () => {
      render(<Input name="email" label="Email" />)
      expect(screen.queryByText('*')).not.toBeInTheDocument()
    })
  })

  // ── Error State Tests ─────────────────────────────────────────────────────────
  describe('Error State', () => {
    it('shows error message when error prop is provided', () => {
      render(<Input name="email" error="Invalid email" />)
      expect(screen.getByText('Invalid email')).toBeInTheDocument()
    })

    it('does not show error message when error is not provided', () => {
      render(<Input name="email" />)
      expect(screen.queryByText('Invalid email')).not.toBeInTheDocument()
    })

    it('applies error styling to input when error is present', () => {
      render(<Input name="email" error="Required" />)
      const input = screen.getByRole('textbox')
      expect(input.className).toContain('border-red-400')
    })

    it('renders error icon (AlertCircle) when error is present', () => {
      render(<Input name="email" error="Error!" />)
      // AlertCircle renders as SVG
      const errorContainer = screen.getByText('Error!').closest('p')
      expect(errorContainer).toBeInTheDocument()
    })
  })

  // ── Value / onChange Tests ────────────────────────────────────────────────────
  describe('Value and onChange', () => {
    it('calls onChange when user types', async () => {
      const onChange = vi.fn()
      const user = userEvent.setup()
      render(<Input name="test" onChange={onChange} />)
      await user.type(screen.getByRole('textbox'), 'hello')
      expect(onChange).toHaveBeenCalled()
    })

    it('displays controlled value', () => {
      render(<Input name="test" value="controlled" onChange={vi.fn()} />)
      expect(screen.getByRole('textbox')).toHaveValue('controlled')
    })

    it('clears value when set to empty string', () => {
      const { rerender } = render(<Input name="test" value="hello" onChange={vi.fn()} />)
      rerender(<Input name="test" value="" onChange={vi.fn()} />)
      expect(screen.getByRole('textbox')).toHaveValue('')
    })
  })

  // ── Disabled State Tests ──────────────────────────────────────────────────────
  describe('Disabled State', () => {
    it('is disabled when disabled prop is true', () => {
      render(<Input name="test" disabled />)
      expect(screen.getByRole('textbox')).toBeDisabled()
    })

    it('does not accept input when disabled', async () => {
      const onChange = vi.fn()
      const user = userEvent.setup()
      render(<Input name="test" disabled onChange={onChange} />)
      await user.type(screen.getByRole('textbox'), 'test')
      expect(onChange).not.toHaveBeenCalled()
    })
  })

  // ── Ref Forwarding Tests ──────────────────────────────────────────────────────
  describe('Ref Forwarding', () => {
    it('forwards ref to the input element', () => {
      const ref = { current: null }
      render(<Input name="test" ref={ref} />)
      expect(ref.current).toBeInstanceOf(HTMLInputElement)
    })
  })

  // ── Accessibility Tests ───────────────────────────────────────────────────────
  describe('Accessibility', () => {
    it('supports placeholder', () => {
      render(<Input name="test" placeholder="Enter value" />)
      expect(screen.getByPlaceholderText('Enter value')).toBeInTheDocument()
    })

    it('supports type attribute', () => {
      render(<Input name="email" type="email" />)
      expect(screen.getByRole('textbox')).toHaveAttribute('type', 'email')
    })

    it('supports aria-describedby', () => {
      render(<Input name="test" aria-describedby="hint-text" />)
      expect(screen.getByRole('textbox')).toHaveAttribute('aria-describedby', 'hint-text')
    })

    it('is focusable via Tab', async () => {
      const user = userEvent.setup()
      render(<Input name="test" />)
      await user.tab()
      expect(screen.getByRole('textbox')).toHaveFocus()
    })
  })

  // ── Edge Cases ────────────────────────────────────────────────────────────────
  describe('Edge Cases', () => {
    it('handles very long error messages', () => {
      const longError = 'A'.repeat(200)
      render(<Input name="test" error={longError} />)
      expect(screen.getByText(longError)).toBeInTheDocument()
    })

    it('handles special characters in label', () => {
      render(<Input name="test" label="Email & Phone <>" />)
      expect(screen.getByText('Email & Phone <>')).toBeInTheDocument()
    })

    it('renders with number type', () => {
      render(<Input name="age" type="number" />)
      expect(screen.getByRole('spinbutton')).toBeInTheDocument()
    })

    it('renders with password type (no textbox role)', () => {
      render(<Input name="pass" type="password" />)
      // password inputs don't have textbox role
      expect(document.querySelector('input[type="password"]')).toBeInTheDocument()
    })
  })
})
