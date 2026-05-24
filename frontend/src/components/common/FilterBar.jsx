import { Search } from 'lucide-react'

export const FilterBar = ({
  searchTerm,
  onSearchChange,
  searchPlaceholder = 'Search...',
  filterOptions = [],
  currentFilter,
  onFilterChange,
  dateFilter,
  onDateChange,
}) => {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      {onSearchChange && (
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            className="input-field pl-9"
            placeholder={searchPlaceholder}
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        {onDateChange && (
          <input
            type="date"
            className="input-field w-auto min-w-36"
            value={dateFilter}
            onChange={(e) => onDateChange(e.target.value)}
          />
        )}

        {onFilterChange && filterOptions.length > 0 && (
          <select
            className="input-field w-auto min-w-40"
            value={currentFilter}
            onChange={(e) => onFilterChange(e.target.value)}
          >
            {filterOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        )}
      </div>
    </div>
  )
}
