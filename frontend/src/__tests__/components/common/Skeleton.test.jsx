import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/react'
import { Skeleton } from '@/components/common/Skeleton'

describe('Skeleton', () => {
  it('renders without crashing', () => {
    const { container } = render(<Skeleton />)
    expect(container.firstChild).toBeInTheDocument()
  })

  it('applies custom className', () => {
    const { container } = render(<Skeleton className="custom-skeleton" />)
    expect(container.firstChild).toHaveClass('custom-skeleton')
  })

  it('renders multiple skeletons', () => {
    const { container } = render(
      <>
        <Skeleton />
        <Skeleton />
        <Skeleton />
      </>
    )
    expect(container.children).toHaveLength(3)
  })
})
