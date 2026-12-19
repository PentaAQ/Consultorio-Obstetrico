import type { ReactNode } from 'react'
import { AlertIcon, RefreshIcon } from '../icons'
import { Button } from './Button'

/** Bloque de carga con la misma forma que el contenido final (evita saltos de diseño). */
export function Skeleton({ className = '' }: { className?: string }) {
  return <span aria-hidden="true" className={`block animate-pulse rounded-sm bg-status-neutral-bg ${className}`} />
}

export function EmptyState({ icon, title, children }: { icon?: ReactNode; title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 py-10 text-center">
      {icon && (
        <span className="mb-3 grid size-10 place-items-center rounded-full bg-surface-subtle text-on-surface-muted">
          {icon}
        </span>
      )}
      <p className="text-body font-semibold text-on-surface">{title}</p>
      {children && <p className="mt-1 max-w-[320px] text-body text-on-surface-muted">{children}</p>}
    </div>
  )
}

export function ErrorState({ onRetry, children }: { onRetry: () => void; children?: ReactNode }) {
  return (
    <div role="alert" className="flex flex-col items-center gap-3 px-6 py-10 text-center">
      <span className="grid size-10 place-items-center rounded-full bg-status-error-bg text-status-error-text">
        <AlertIcon className="size-5" />
      </span>
      <p className="text-body text-on-surface">{children ?? 'No pudimos cargar esta información.'}</p>
      <Button variant="secondary" onClick={onRetry} icon={<RefreshIcon className="size-4" />}>
        Reintentar
      </Button>
    </div>
  )
}
