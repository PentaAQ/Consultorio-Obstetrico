export type ButtonVariant = 'primary' | 'secondary' | 'ghost'

const base =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-4 text-body font-semibold ' +
  'transition-[background-color,border-color,color,transform] duration-120 ease-state ' +
  'active:scale-[0.98] disabled:pointer-events-none disabled:opacity-60 cursor-pointer'

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-primary text-on-primary hover:bg-primary-hover',
  secondary:
    'border border-outline-strong bg-surface text-on-surface hover:border-primary hover:text-primary-hover',
  ghost: 'text-on-surface-muted hover:bg-primary-soft hover:text-on-primary-soft',
}

/** Clases de botón para usar en otros elementos (p. ej. un <Link> que se ve como botón). */
export function buttonClasses(variant: ButtonVariant = 'primary', className = '') {
  return `${base} ${variants[variant]} ${className}`
}
