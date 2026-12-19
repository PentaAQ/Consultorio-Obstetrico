import { useId, type InputHTMLAttributes, type ReactNode } from 'react'

type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string
  icon?: ReactNode
  /** Contenido al final del campo, p. ej. el botón de mostrar contraseña. */
  trailing?: ReactNode
  invalid?: boolean
}

export function TextField({ label, icon, trailing, invalid, id, className = '', ...props }: TextFieldProps) {
  const autoId = useId()
  const inputId = id ?? autoId

  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      <label htmlFor={inputId} className="text-caption font-semibold text-on-surface">
        {label}
      </label>
      <div
        className={
          'group flex min-h-12 items-center gap-3 rounded-md border bg-surface px-3.5 ' +
          'transition-[border-color,box-shadow] duration-120 ease-state ' +
          'focus-within:border-primary focus-within:ring-3 focus-within:ring-primary-soft ' +
          (invalid ? 'border-error' : 'border-outline-strong hover:border-on-surface-muted/50')
        }
      >
        {icon && (
          <span className="shrink-0 text-on-surface-muted transition-colors group-focus-within:text-primary">
            {icon}
          </span>
        )}
        <input
          id={inputId}
          aria-invalid={invalid || undefined}
          className="min-w-0 flex-1 bg-transparent py-3 text-body text-on-surface outline-none placeholder:text-on-surface-muted/80"
          {...props}
        />
        {trailing}
      </div>
    </div>
  )
}
