import clsx from 'clsx'

const tones = {
  slate: 'bg-slate-100 text-slate-700',
  blue: 'bg-blue-50 text-blue-700',
  green: 'bg-emerald-50 text-emerald-700',
  amber: 'bg-amber-50 text-amber-700',
  red: 'bg-red-50 text-red-700',
}

export const Badge = ({ tone = 'slate', className, children }) => (
  <span className={clsx('badge', tones[tone] || tones.slate, className)}>
    {children}
  </span>
)
