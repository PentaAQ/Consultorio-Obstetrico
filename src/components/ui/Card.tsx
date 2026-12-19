import type { HTMLAttributes, ReactNode } from 'react'

type CardProps = HTMLAttributes<HTMLElement> & { as?: 'section' | 'div' | 'article' }

/** Superficie base: blanca, borde 1px, radio 14 (sin sombras: el sistema es de bordes). */
export function Card({ as: Tag = 'section', className = '', ...props }: CardProps) {
  return <Tag className={`rounded-card border border-outline bg-surface ${className}`} {...props} />
}

type CardHeaderProps = { title: string; titleId?: string; meta?: ReactNode; className?: string }

export function CardHeader({ title, titleId, meta, className = '' }: CardHeaderProps) {
  return (
    <div className={`flex items-center justify-between gap-4 ${className}`}>
      <h2 id={titleId} className="font-display text-headline-sm font-semibold text-on-surface">
        {title}
      </h2>
      {meta && <div className="shrink-0 text-caption text-on-surface-muted">{meta}</div>}
    </div>
  )
}
