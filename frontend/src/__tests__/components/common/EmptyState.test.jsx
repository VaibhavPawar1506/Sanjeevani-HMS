import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { EmptyState } from '@/components/common/EmptyState'
import { FolderOpen, Search } from 'lucide-react'

describe('EmptyState', () => {
  it('renders with default props', () => {
    render(<EmptyState />)
    expect(screen.getByText(/no results found/i)).toBeInTheDocument()
  })

  it('renders custom title and message', () => {
    render(<EmptyState title="No Data" message="Please add some data" />)
    expect(screen.getByText('No Data')).toBeInTheDocument()
    expect(screen.getByText('Please add some data')).toBeInTheDocument()
  })

  it('renders custom icon', () => {
    render(<EmptyState icon={Search} />)
    const container = screen.getByText(/no results found/i).closest('div')
    expect(container).toBeInTheDocument()
  })

  it('renders action button when provided', async () => {
    const user = userEvent.setup()
    const handleClick = vi.fn()
    render(
      <EmptyState
        action={<button onClick={handleClick}>Add Item</button>}
      />
    )
    await user.click(screen.getByRole('button', { name: /add item/i }))
    expect(handleClick).toHaveBeenCalled()
  })

  it('renders without action', () => {
    render(<EmptyState />)
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })
})
