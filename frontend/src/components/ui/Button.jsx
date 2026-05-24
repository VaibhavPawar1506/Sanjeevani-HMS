import { forwardRef } from 'react'
import clsx from 'clsx'

const variants = {
  primary: 'btn-primary',
  secondary: 'btn-secondary',
  danger: 'btn-danger',
  ghost: 'btn-ghost',
}

const sizes = {
  sm: 'h-8 px-2.5 text-xs',
  md: 'h-10 px-3.5 text-sm',
  lg: 'h-11 px-4 text-sm',
}

export const Button = forwardRef(({
  variant = 'primary',
  size = 'md',
  className,
  children,
  ...props
}, ref) => (
  <button
    ref={ref}
    className={clsx(variants[variant] || variants.primary, sizes[size], className)}
    {...props}
  >
    {children}
  </button>
))

Button.displayName = 'Button'
