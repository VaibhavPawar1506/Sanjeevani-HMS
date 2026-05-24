import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { FormSelect } from '@/components/forms/FormSelect'

describe('FormSelect', () => {
  const options = [
    { value: 'option1', label: 'Option 1' },
    { value: 'option2', label: 'Option 2' },
    { value: 'option3', label: 'Option 3' },
  ]

  it('renders select with options', () => {
    render(<FormSelect name="test" options={options} />)
    expect(screen.getByRole('combobox')).toBeInTheDocument()
    expect(screen.getByText('Option 1')).toBeInTheDocument()
  })

  it('renders label when provided', () => {
    render(<FormSelect label="Choose Option" name="test" options={options} />)
    expect(screen.getByLabelText(/choose option/i)).toBeInTheDocument()
  })

  it('shows required asterisk', () => {
    render(<FormSelect label="Required" name="test" options={options} required />)
    expect(screen.getByText('*')).toBeInTheDocument()
  })

  it('displays error message', () => {
    render(<FormSelect name="test" options={options} error="This field is required" />)
    expect(screen.getByText(/this field is required/i)).toBeInTheDocument()
  })

  it('calls onChange when selection changes', async () => {
    const user = userEvent.setup()
    const handleChange = vi.fn()
    render(<FormSelect name="test" options={options} onChange={handleChange} />)
    
    await user.selectOptions(screen.getByRole('combobox'), 'option2')
    expect(handleChange).toHaveBeenCalled()
  })

  it('is disabled when disabled prop is true', () => {
    render(<FormSelect name="test" options={options} disabled />)
    expect(screen.getByRole('combobox')).toBeDisabled()
  })

  it('renders placeholder option', () => {
    render(<FormSelect name="test" options={options} placeholder="Select one" />)
    expect(screen.getByText('Select one')).toBeInTheDocument()
  })

  it('forwards ref correctly', () => {
    const ref = { current: null }
    render(<FormSelect ref={ref} name="test" options={options} />)
    expect(ref.current).toBeInstanceOf(HTMLSelectElement)
  })

  it('applies error styling when error exists', () => {
    render(<FormSelect name="test" options={options} error="Error" />)
    expect(screen.getByRole('combobox')).toHaveClass('border-red-400')
  })

  it('handles empty options array', () => {
    render(<FormSelect name="test" options={[]} />)
    expect(screen.getByRole('combobox')).toBeInTheDocument()
  })
})
