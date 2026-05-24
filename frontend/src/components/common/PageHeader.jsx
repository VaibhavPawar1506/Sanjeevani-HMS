export const PageHeader = ({ title, subtitle, actions }) => {
  return (
    <div className="glass-card flex flex-col gap-4 px-6 py-5 sm:flex-row sm:items-end sm:justify-between border-b-4 border-b-blue-500/20 mb-2">
      <div className="relative z-10">
        <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-br from-slate-900 to-slate-700 bg-clip-text text-transparent">{title}</h1>
        {subtitle && <p className="mt-1.5 text-sm font-medium text-slate-500">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-3 relative z-10">{actions}</div>}
    </div>
  )
}
