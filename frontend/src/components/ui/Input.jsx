import { forwardRef } from 'react'
import { AlertCircle } from 'lucide-react'
import clsx from 'clsx'

export const Input = forwardRef(({
  label,
  error,
  className,
  id,
  name,
  required,
  ...props
}, ref) => {
  const inputId = id || name

  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={inputId} className="block text-sm font-medium text-slate-700">
          {label}
          {required && <span className="ml-0.5 text-red-500">*</span>}
        </label>
      )}
      <input
        id={inputId}
        name={name}
        ref={ref}
        required={required}
        className={clsx(
          'input-field',
          error && 'border-red-400 focus:border-red-500 focus:ring-red-500',
          className
        )}
        {...props}
      />
      {error && (
        <p className="flex items-center gap-1 text-xs text-red-600">
          <AlertCircle className="h-3.5 w-3.5" />
          {error}
        </p>
      )}
    </div>
  )
})

Input.displayName = 'Input'
