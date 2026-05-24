import { ChevronLeft, ChevronRight } from 'lucide-react'

export const Pagination = ({ currentPage, totalPages, onPageChange }) => {
  if (totalPages <= 1) return null

  const getVisiblePages = () => {
    const pages = []
    const maxVisible = 5
    let start = Math.max(0, currentPage - Math.floor(maxVisible / 2))
    let end = Math.min(totalPages, start + maxVisible)

    if (end - start < maxVisible) {
      start = Math.max(0, end - maxVisible)
    }

    for (let i = start; i < end; i += 1) {
      pages.push(i)
    }
    return pages
  }

  const visiblePages = getVisiblePages()

  return (
    <div className="flex flex-col gap-3 border-t border-slate-200 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-slate-500">
        Page <span className="font-medium text-slate-700">{currentPage + 1}</span> of{' '}
        <span className="font-medium text-slate-700">{totalPages}</span>
      </p>
      <div className="flex items-center gap-1">
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 0}
          className="btn-secondary h-8 px-2"
          aria-label="Previous page"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        {visiblePages[0] > 0 && (
          <>
            <button onClick={() => onPageChange(0)} className="btn-secondary h-8 px-2.5 text-xs">
              1
            </button>
            {visiblePages[0] > 1 && <span className="px-1 text-slate-400">...</span>}
          </>
        )}

        {visiblePages.map((idx) => (
          <button
            key={idx}
            onClick={() => onPageChange(idx)}
            className={`h-8 rounded-md px-2.5 text-xs font-medium transition-colors ${
              idx === currentPage
                ? 'bg-blue-700 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {idx + 1}
          </button>
        ))}

        {visiblePages[visiblePages.length - 1] < totalPages - 1 && (
          <>
            {visiblePages[visiblePages.length - 1] < totalPages - 2 && (
              <span className="px-1 text-slate-400">...</span>
            )}
            <button onClick={() => onPageChange(totalPages - 1)} className="btn-secondary h-8 px-2.5 text-xs">
              {totalPages}
            </button>
          </>
        )}

        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages - 1}
          className="btn-secondary h-8 px-2"
          aria-label="Next page"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}
