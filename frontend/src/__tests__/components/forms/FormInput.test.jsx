/**
 * FormInput & FormSelect Components — Complete Test Suite
 */
import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { FormInput } from '@/components/forms/FormInput'
import { FormSelect } from '@/components/forms/FormSelect'

describe('FormInput Component', () => {
  // ── Render Tests ──────────────────────────────────────────────────────────────
  describe('Rendering', () => {
    it('renders input element', () => {
      render(<FormInput name="email" />)
      expect(screen.getByRole('textbox')).toBeInTheDocument()
    })

    it('renders label when provided', () => {
      render(<FormInput name="email" label="Email Address" />)
      expect(screen.getByText('Email Address')).toBeInTheDocument()
    })

    it('does not render label when not provided', () => {
      render(<FormInput name="email" />)
      expect(screen.queryByRole('label')).not.toBeInTheDocument()
    })

    it('has displayName set', () => {
      expect(FormInput.displayName).toBe('FormInput')
    })
  })

  // ── Label Tests ───────────────────────────────────────────────────────────────
  describe('Label', () => {
    it('associates label with input via htmlFor', () => {
      render(<FormInput name="email" label="Email" />)
      const label = screen.getByText('Email')
      expect(label).toHaveAttribute('for', 'email')
    })

    it('shows required asterisk when required=true', () => {
      render(<FormInput name="email" label="Email" required />)
      expect(screen.getByText('*')).toBeInTheDocument()
    })

    it('does not show asterisk when required=false', () => {
      render(<FormInput name="email" label="Email" />)
      expect(screen.queryByText('*')).not.toBeInTheDocument()
    })
  })

  // ── Error Tests ───────────────────────────────────────────────────────────────
  describe('Error State', () => {
    it('shows error message', () => {
      render(<FormInput name="email" error="Email is required" />)
      expect(screen.getByText('Email is required')).toBeInTheDocument()
    })

    it('applies error border class', () => {
      render(<FormInput name="email" error="Required" />)
      expect(screen.getByRole('textbox').className).toContain('border-red-400')
    })

    it('does not show error when not provided', () => {
      render(<FormInput name="email" />)
      expect(screen.queryByText('Email is required')).not.toBeInTheDocument()
    })
  })

  // ── Input Types ───────────────────────────────────────────────────────────────
  describe('Input Types', () => {
    it('defaults to type="text"', () => {
      render(<FormInput name="test" />)
      expect(screen.getByRole('textbox')).toHaveAttribute('type', 'text')
    })

    it('renders type="email"', () => {
      render(<FormInput name="email" type="email" />)
      expect(screen.getByRole('textbox')).toHaveAttribute('type', 'email')
    })

    it('renders type="number"', () => {
      render(<FormInput name="age" type="number" />)
      expect(screen.getByRole('spinbutton')).toBeInTheDocument()
    })

    it('renders type="password"', () => {
      render(<FormInput name="pass" type="password" />)
      expect(document.querySelector('input[type="password"]')).toBeInTheDocument()
    })

    it('renders type="date"', () => {
      render(<FormInput name="dob" type="date" />)
      expect(document.querySelector('input[type="date"]')).toBeInTheDocument()
    })
  })

  // ── Disabled Tests ────────────────────────────────────────────────────────────
  describe('Disabled State', () => {
    it('is disabled when disabled=true', () => {
      render(<FormInput name="test" disabled />)
      expect(screen.getByRole('textbox')).toBeDisabled()
    })

    it('does not accept input when disabled', async () => {
      const onChange = vi.fn()
      const user = userEvent.setup()
      render(<FormInput name="test" disabled onChange={onChange} />)
      await user.type(screen.getByRole('textbox'), 'test')
      expect(onChange).not.toHaveBeenCalled()
    })
  })

  // ── Value Tests ───────────────────────────────────────────────────────────────
  describe('Value', () => {
    it('displays controlled value', () => {
      render(<FormInput name="test" value="hello" onChange={vi.fn()} />)
      expect(screen.getByRole('textbox')).toHaveValue('hello')
    })

    it('calls onChange on input', async () => {
      const onChange = vi.fn()
      const user = userEvent.setup()
      render(<FormInput name="test" onChange={onChange} />)
      await user.type(screen.getByRole('textbox'), 'a')
      expect(onChange).toHaveBeenCalled()
    })
  })

  // ── Ref Forwarding ────────────────────────────────────────────────────────────
  describe('Ref Forwarding', () => {
    it('forwards ref to input element', () => {
      const ref = { current: null }
      render(<FormInput name="test" ref={ref} />)
      expect(ref.current).toBeInstanceOf(HTMLInputElement)
    })
  })

  // ── Accessibility ─────────────────────────────────────────────────────────────
  describe('Accessibility', () => {
    it('supports placeholder', () => {
      render(<FormInput name="test" placeholder="Enter value" />)
      expect(screen.getByPlaceholderText('Enter value')).toBeInTheDocument()
    })

    it('is focusable via Tab', async () => {
      const user = userEvent.setup()
      render(<FormInput name="test" />)
      await user.tab()
      expect(screen.getByRole('textbox')).toHaveFocus()
    })
  })
})

describe('FormSelect Component', () => {
  const OPTIONS = [
    { value: 'MALE', label: 'Male' },
    { value: 'FEMALE', label: 'Female' },
    { value: 'OTHER', label: 'Other' },
  ]

  // ── Render Tests ──────────────────────────────────────────────────────────────
  describe('Rendering', () => {
    it('renders select element', () => {
      render(<FormSelect name="gender" options={OPTIONS} />)
      expect(screen.getByRole('combobox')).toBeInTheDocument()
    })

    it('renders all options', () => {
      render(<FormSelect name="gender" options={OPTIONS} />)
      expect(screen.getByRole('option', { name: 'Male' })).toBeInTheDocument()
      expect(screen.getByRole('option', { name: 'Female' })).toBeInTheDocument()
      expect(screen.getByRole('option', { name: 'Other' })).toBeInTheDocument()
    })

    it('renders placeholder option', () => {
      render(<FormSelect name="gender" options={OPTIONS} placeholder="Select gender" />)
      expect(screen.getByRole('option', { name: 'Select gender' })).toBeInTheDocument()
    })

    it('renders default placeholder when not provided', () => {
      render(<FormSelect name="gender" options={OPTIONS} />)
      expect(screen.getByRole('option', { name: 'Select an option' })).toBeInTheDocument()
    })

    it('has displayName set', () => {
      expect(FormSelect.displayName).toBe('FormSelect')
    })
  })

  // ── Label Tests ───────────────────────────────────────────────────────────────
  describe('Label', () => {
    it('renders label when provided', () => {
      render(<FormSelect name="gender" label="Gender" options={OPTIONS} />)
      expect(screen.getByText('Gender')).toBeInTheDocument()
    })

    it('shows required asterisk', () => {
      render(<FormSelect name="gender" label="Gender" options={OPTIONS} required />)
      expect(screen.getByText('*')).toBeInTheDocument()
    })
  })

  // ── Error Tests ───────────────────────────────────────────────────────────────
  describe('Error State', () => {
    it('shows error message', () => {
      render(<FormSelect name="gender" options={OPTIONS} error="Please select gender" />)
      expect(screen.getByText('Please select gender')).toBeInTheDocument()
    })

    it('applies error border class', () => {
      render(<FormSelect name="gender" options={OPTIONS} error="Required" />)
      expect(screen.getByRole('combobox').className).toContain('border-red-400')
    })
  })

  // ── Value Tests ───────────────────────────────────────────────────────────────
  describe('Value', () => {
    it('shows selected value', () => {
      render(<FormSelect name="gender" options={OPTIONS} value="MALE" onChange={vi.fn()} />)
      expect(screen.getByRole('combobox')).toHaveValue('MALE')
    })

    it('calls onChange when selection changes', async () => {
      const onChange = vi.fn()
      const user = userEvent.setup()
      render(<FormSelect name="gender" options={OPTIONS} value="" onChange={onChange} />)
      await user.selectOptions(screen.getByRole('combobox'), 'FEMALE')
      expect(onChange).toHaveBeenCalled()
    })
  })

  // ── Disabled Tests ────────────────────────────────────────────────────────────
  describe('Disabled State', () => {
    it('is disabled when disabled=true', () => {
      render(<FormSelect name="gender" options={OPTIONS} disabled />)
      expect(screen.getByRole('combobox')).toBeDisabled()
    })
  })

  // ── Ref Forwarding ────────────────────────────────────────────────────────────
  describe('Ref Forwarding', () => {
    it('forwards ref to select element', () => {
      const ref = { current: null }
      render(<FormSelect name="gender" options={OPTIONS} ref={ref} />)
      expect(ref.current).toBeInstanceOf(HTMLSelectElement)
    })
  })

  // ── Empty Options ─────────────────────────────────────────────────────────────
  describe('Empty Options', () => {
    it('renders only placeholder when options is empty', () => {
      render(<FormSelect name="test" options={[]} />)
      const options = screen.getAllByRole('option')
      expect(options).toHaveLength(1) // Only placeholder
    })
  })
})
