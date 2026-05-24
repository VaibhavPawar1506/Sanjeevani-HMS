export const StatCard = ({ title, value, icon: Icon, color = 'primary', detail }) => {
  const colorStyles = {
    primary: 'from-blue-500/20 to-indigo-500/20 text-blue-600 border-blue-200/50',
    green: 'from-emerald-500/20 to-teal-500/20 text-emerald-600 border-emerald-200/50',
    warning: 'from-amber-500/20 to-orange-500/20 text-amber-600 border-amber-200/50',
    danger: 'from-red-500/20 to-rose-500/20 text-red-600 border-red-200/50',
    blue: 'from-cyan-500/20 to-blue-500/20 text-cyan-600 border-cyan-200/50',
    cyan: 'from-sky-500/20 to-cyan-500/20 text-sky-600 border-sky-200/50',
    violet: 'from-violet-500/20 to-purple-500/20 text-violet-600 border-violet-200/50',
    orange: 'from-orange-500/20 to-amber-500/20 text-orange-600 border-orange-200/50',
  }

  const iconColors = {
    primary: 'text-blue-600 drop-shadow-[0_0_8px_rgba(37,99,235,0.5)]',
    green: 'text-emerald-600 drop-shadow-[0_0_8px_rgba(5,150,105,0.5)]',
    warning: 'text-amber-600 drop-shadow-[0_0_8px_rgba(217,119,6,0.5)]',
    danger: 'text-red-600 drop-shadow-[0_0_8px_rgba(220,38,38,0.5)]',
    blue: 'text-cyan-600 drop-shadow-[0_0_8px_rgba(8,145,178,0.5)]',
    cyan: 'text-sky-600 drop-shadow-[0_0_8px_rgba(2,132,199,0.5)]',
    violet: 'text-violet-600 drop-shadow-[0_0_8px_rgba(124,58,237,0.5)]',
    orange: 'text-orange-600 drop-shadow-[0_0_8px_rgba(234,88,12,0.5)]',
  }

  return (
    <div className="glass-card relative overflow-hidden min-h-[112px] flex items-start gap-4 p-5">
      {/* Subtle Background Glow */}
      <div className={`absolute -inset-1 opacity-20 blur-xl bg-gradient-to-br ${colorStyles[color] || colorStyles.primary} rounded-full`} />
      
      {Icon && (
        <div className={`relative flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${colorStyles[color] || colorStyles.primary} shadow-sm border backdrop-blur-md`}>
          <Icon className={`h-6 w-6 ${iconColors[color] || iconColors.primary}`} />
        </div>
      )}
      <div className="min-w-0 relative z-10 flex-1">
        <p className="text-xs font-bold tracking-wider uppercase text-slate-500">{title}</p>
        <p className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900 drop-shadow-sm">{value}</p>
        {detail && <p className="mt-1.5 text-xs font-medium text-slate-500 flex items-center gap-1">{detail}</p>}
      </div>
    </div>
  )
}
