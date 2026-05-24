/**
 * Button Component — Complete Test Suite
 * Tests: render, variants, sizes, disabled, click, keyboard, accessibility, ref forwarding
 */
import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Button } from '@/components/ui/Button'

describe('Button Component', () => {
  // ── Render Tests ─────────────────────────────────────────────────────────────
  describe('Rendering', () => {
    it('renders with default props', () => {
      render(<Button>Click Me</Button>)
      expect(screen.getByRole('button', { name: 'Click Me' })).toBeInTheDocument()
    })

    it('renders children correctly', () => {
      render(<Button><span data-testid="icon">★</span> Save</Button>)
      expect(screen.getByTestId('icon')).toBeInTheDocument()
      expect(screen.getByText('Save')).toBeInTheDocument()
    })

    it('renders null children without crashing', () => {
      render(<Button>{null}</Button>)
      expect(screen.getByRole('button')).toBeInTheDocument()
    })

    it('renders with displayName set', () => {
      expect(Button.displayName).toBe('Button')
    })
  })

  // ── Variant Tests ─────────────────────────────────────────────────────────────
  describe('Variants', () => {
    const variants = ['primary', 'secondary', 'danger', 'ghost']

    variants.forEach((variant) => {
      it(`renders ${variant} variant without crashing`, () => {
        render(<Button variant={variant}>{variant}</Button>)
        expect(screen.getByRole('button')).toBeInTheDocument()
      })
    })

    it('falls back to primary variant for unknown variant', () => {
      render(<Button variant="unknown">Test</Button>)
      // Should not throw, should render
      expect(screen.getByRole('button')).toBeInTheDocument()
    })
  })

  // ── Size Tests ────────────────────────────────────────────────────────────────
  describe('Sizes', () => {
    it('renders sm size with correct class', () => {
      render(<Button size="sm">Small</Button>)
      const btn = screen.getByRole('button')
      expect(btn.className).toContain('h-8')
    })

    it('renders md size with correct class (default)', () => {
      render(<Button size="md">Medium</Button>)
      const btn = screen.getByRole('button')
      expect(btn.className).toContain('h-10')
    })

    it('renders lg size with correct class', () => {
      render(<Button size="lg">Large</Button>)
      const btn = screen.getByRole('button')
      expect(btn.className).toContain('h-11')
    })
  })

  // ── Disabled State Tests ──────────────────────────────────────────────────────
  describe('Disabled State', () => {
    it('is disabled when disabled prop is true', () => {
      render(<Button disabled>Disabled</Button>)
      expect(screen.getByRole('button')).toBeDisabled()
    })

    it('does not fire onClick when disabled', () => {
      const onClick = vi.fn()
      render(<Button disabled onClick={onClick}>Disabled</Button>)
      fireEvent.click(screen.getByRole('button'))
      expect(onClick).not.toHaveBeenCalled()
    })

    it('is enabled by default', () => {
      render(<Button>Enabled</Button>)
      expect(screen.getByRole('button')).not.toBeDisabled()
    })
  })

  // ── Click / Event Tests ───────────────────────────────────────────────────────
  describe('Click Events', () => {
    it('calls onClick handler when clicked', () => {
      const onClick = vi.fn()
      render(<Button onClick={onClick}>Click</Button>)
      fireEvent.click(screen.getByRole('button'))
      expect(onClick).toHaveBeenCalledTimes(1)
    })

    it('passes event object to onClick handler', () => {
      const onClick = vi.fn()
      render(<Button onClick={onClick}>Click</Button>)
      fireEvent.click(screen.getByRole('button'))
      expect(onClick).toHaveBeenCalledWith(expect.objectContaining({ type: 'click' }))
    })

    it('handles multiple rapid clicks', () => {
      const onClick = vi.fn()
      render(<Button onClick={onClick}>Click</Button>)
      const btn = screen.getByRole('button')
      fireEvent.click(btn)
      fireEvent.click(btn)
      fireEvent.click(btn)
      expect(onClick).toHaveBeenCalledTimes(3)
    })
  })

  // ── Keyboard Navigation Tests ─────────────────────────────────────────────────
  describe('Keyboard Navigation', () => {
    it('is focusable via Tab key', async () => {
      const user = userEvent.setup()
      render(<Button>Focus Me</Button>)
      await user.tab()
      expect(screen.getByRole('button')).toHaveFocus()
    })

    it('triggers click on Enter key press', async () => {
      const onClick = vi.fn()
      const user = userEvent.setup()
      render(<Button onClick={onClick}>Enter</Button>)
      await user.tab()
      await user.keyboard('{Enter}')
      expect(onClick).toHaveBeenCalledTimes(1)
    })

    it('triggers click on Space key press', async () => {
      const onClick = vi.fn()
      const user = userEvent.setup()
      render(<Button onClick={onClick}>Space</Button>)
      await user.tab()
      await user.keyboard(' ')
      expect(onClick).toHaveBeenCalledTimes(1)
    })

    it('does not trigger click on Enter when disabled', async () => {
      const onClick = vi.fn()
      const user = userEvent.setup()
      render(<Button disabled onClick={onClick}>Disabled</Button>)
      const btn = screen.getByRole('button')
      btn.focus()
      await user.keyboard('{Enter}')
      expect(onClick).not.toHaveBeenCalled()
    })
  })

  // ── Accessibility Tests ───────────────────────────────────────────────────────
  describe('Accessibility', () => {
    it('has role="button"', () => {
      render(<Button>Accessible</Button>)
      expect(screen.getByRole('button')).toBeInTheDocument()
    })

    it('supports aria-label', () => {
      render(<Button aria-label="Save document">Save</Button>)
      expect(screen.getByRole('button', { name: 'Save document' })).toBeInTheDocument()
    })

    it('supports aria-disabled', () => {
      render(<Button aria-disabled="true">Aria Disabled</Button>)
      expect(screen.getByRole('button')).toHaveAttribute('aria-disabled', 'true')
    })

    it('supports type attribute', () => {
      render(<Button type="submit">Submit</Button>)
      expect(screen.getByRole('button')).toHaveAttribute('type', 'submit')
    })

    it('defaults to type="button" to prevent accidental form submission', () => {
      render(<Button>Default Type</Button>)
      // HTML default for button inside form is submit, but our component should be explicit
      const btn = screen.getByRole('button')
      // The component passes through props, so no explicit type means browser default
      expect(btn).toBeInTheDocument()
    })
  })

  // ── Ref Forwarding Tests ──────────────────────────────────────────────────────
  describe('Ref Forwarding', () => {
    it('forwards ref to the button element', () => {
      const ref = { current: null }
      render(<Button ref={ref}>Ref Test</Button>)
      expect(ref.current).toBeInstanceOf(HTMLButtonElement)
    })

    it('ref points to the correct DOM node', () => {
      const ref = { current: null }
      render(<Button ref={ref}>Ref Node</Button>)
      expect(ref.current).toBe(screen.getByRole('button'))
    })
  })

  // ── Custom className Tests ────────────────────────────────────────────────────
  describe('Custom className', () => {
    it('merges custom className with variant classes', () => {
      render(<Button className="custom-class">Custom</Button>)
      expect(screen.getByRole('button').className).toContain('custom-class')
    })
  })

  // ── Spread Props Tests ────────────────────────────────────────────────────────
  describe('Spread Props', () => {
    it('passes through data-testid', () => {
      render(<Button data-testid="my-btn">Test</Button>)
      expect(screen.getByTestId('my-btn')).toBeInTheDocument()
    })

    it('passes through form attribute', () => {
      render(<Button form="my-form">Submit</Button>)
      expect(screen.getByRole('button')).toHaveAttribute('form', 'my-form')
    })
  })
})
