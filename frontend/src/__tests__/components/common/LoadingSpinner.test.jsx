/**
 * LoadingSpinner & Skeleton Components — Complete Test Suite
 */
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { Skeleton, TableSkeleton, CardSkeleton } from '@/components/common/Skeleton'

describe('LoadingSpinner Component', () => {
  describe('Rendering', () => {
    it('renders without crashing', () => {
      const { container } = render(<LoadingSpinner />)
      expect(container.firstChild).toBeInTheDocument()
    })

    it('renders an SVG spinner icon', () => {
      const { container } = render(<LoadingSpinner />)
      expect(container.querySelector('svg')).toBeInTheDocument()
    })

    it('applies animate-spin class', () => {
      const { container } = render(<LoadingSpinner />)
      expect(container.querySelector('.animate-spin')).toBeInTheDocument()
    })
  })

  describe('Sizes', () => {
    it('renders sm size', () => {
      const { container } = render(<LoadingSpinner size="sm" />)
      expect(container.querySelector('.w-5')).toBeInTheDocument()
    })

    it('renders md size (default)', () => {
      const { container } = render(<LoadingSpinner />)
      expect(container.querySelector('.w-8')).toBeInTheDocument()
    })

    it('renders lg size', () => {
      const { container } = render(<LoadingSpinner size="lg" />)
      expect(container.querySelector('.w-12')).toBeInTheDocument()
    })
  })

  describe('Full Screen Mode', () => {
    it('renders full screen wrapper when fullScreen=true', () => {
      const { container } = render(<LoadingSpinner fullScreen />)
      expect(container.querySelector('.min-h-\\[60vh\\]')).toBeInTheDocument()
    })

    it('does not render full screen wrapper when fullScreen=false', () => {
      const { container } = render(<LoadingSpinner fullScreen={false} />)
      expect(container.querySelector('.min-h-\\[60vh\\]')).not.toBeInTheDocument()
    })

    it('renders centered spinner in full screen mode', () => {
      const { container } = render(<LoadingSpinner fullScreen />)
      const wrapper = container.querySelector('.flex.items-center.justify-center')
      expect(wrapper).toBeInTheDocument()
    })
  })
})

describe('Skeleton Component', () => {
  describe('Rendering', () => {
    it('renders a div with animate-pulse', () => {
      const { container } = render(<Skeleton />)
      expect(container.querySelector('.animate-pulse')).toBeInTheDocument()
    })

    it('applies custom className', () => {
      const { container } = render(<Skeleton className="h-10 w-full" />)
      const el = container.firstChild
      expect(el.className).toContain('h-10')
      expect(el.className).toContain('w-full')
    })

    it('passes through additional props', () => {
      render(<Skeleton data-testid="skeleton-item" />)
      expect(screen.getByTestId('skeleton-item')).toBeInTheDocument()
    })
  })
})

describe('TableSkeleton Component', () => {
  describe('Rendering', () => {
    it('renders without crashing', () => {
      const { container } = render(<TableSkeleton />)
      expect(container.firstChild).toBeInTheDocument()
    })

    it('renders default 5 rows', () => {
      const { container } = render(<TableSkeleton />)
      // 1 header row + 5 data rows = 6 skeleton rows
      const rows = container.querySelectorAll('.flex.gap-3')
      expect(rows).toHaveLength(5)
    })

    it('renders custom number of rows', () => {
      const { container } = render(<TableSkeleton rows={3} />)
      const rows = container.querySelectorAll('.flex.gap-3')
      expect(rows).toHaveLength(3)
    })

    it('renders default 4 columns per row', () => {
      const { container } = render(<TableSkeleton rows={1} cols={4} />)
      const cols = container.querySelectorAll('.flex.gap-3 .flex-1')
      expect(cols).toHaveLength(4)
    })

    it('renders custom number of columns', () => {
      const { container } = render(<TableSkeleton rows={1} cols={6} />)
      const cols = container.querySelectorAll('.flex.gap-3 .flex-1')
      expect(cols).toHaveLength(6)
    })
  })
})

describe('CardSkeleton Component', () => {
  describe('Rendering', () => {
    it('renders without crashing', () => {
      const { container } = render(<CardSkeleton />)
      expect(container.firstChild).toBeInTheDocument()
    })

    it('renders multiple skeleton lines', () => {
      const { container } = render(<CardSkeleton />)
      const skeletons = container.querySelectorAll('.animate-pulse')
      expect(skeletons.length).toBeGreaterThan(2)
    })

    it('renders action button skeletons', () => {
      const { container } = render(<CardSkeleton />)
      const buttonSkeletons = container.querySelectorAll('.h-9')
      expect(buttonSkeletons.length).toBeGreaterThan(0)
    })
  })
})
