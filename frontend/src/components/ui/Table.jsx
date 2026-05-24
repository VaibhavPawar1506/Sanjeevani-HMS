import { EmptyState } from '@/components/common/EmptyState'

export const Table = ({ columns = [], rows = [], getRowKey, emptyTitle, emptyMessage }) => {
  if (!rows.length) {
    return (
      <EmptyState
        title={emptyTitle || 'No records found'}
        message={emptyMessage || 'Try changing the filters or refreshing the page.'}
      />
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="table">
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.key} className={column.headerClassName}>
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={getRowKey ? getRowKey(row, index) : row.id ?? index}>
              {columns.map((column) => (
                <td key={column.key} className={column.className}>
                  {column.render ? column.render(row, index) : row[column.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
