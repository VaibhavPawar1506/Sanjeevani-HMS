import { FolderOpen } from 'lucide-react'

export const EmptyState = ({
  title = 'No results found',
  message = 'Try adjusting your filters or search terms.',
  icon: Icon = FolderOpen,
  action,
}) => {
  return (
    <div className="flex flex-col items-center justify-center px-4 py-12 text-center">
      <div className="mb-3 rounded-md bg-slate-100 p-3.5">
        <Icon className="h-6 w-6 text-slate-400" />
      </div>
      <h3 className="mb-1 text-sm font-semibold text-slate-900">{title}</h3>
      <p className="max-w-sm text-sm text-slate-500">{message}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}
