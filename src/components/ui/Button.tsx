import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { SpinnerIcon } from '../icons'

type Variant = 'primary' | 'secondary' | 'ghost'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant
  loading?: boolean
  icon?: ReactNode
}

const base =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-4 text-body font-semibold ' +
  'transition-[background-color,border-color,color,transform] duration-120 ease-state ' +
  'active:scale-[0.98] disabled:pointer-events-none disabled:opacity-60 cursor-pointer'

const variants: Record<Variant, string> = {
  primary: 'bg-primary text-on-primary hover:bg-primary-hover',
  secondary:
    'border border-outline-strong bg-surface text-on-surface hover:border-primary hover:text-primary-hover',
  ghost: 'text-on-surface-muted hover:bg-primary-soft hover:text-on-primary-soft',
}

export function Button({
  variant = 'primary',
  loading = false,
  icon,
  className = '',
  children,
  disabled,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`${base} ${variants[variant]} ${className}`}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading ? <SpinnerIcon className="size-4 animate-spin" /> : icon}
      {children}
    </button>
  )
}
