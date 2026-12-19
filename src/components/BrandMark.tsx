import { HeartMark } from './icons'

type BrandMarkProps = {
  /** "light": sobre la foto (texto blanco). "default": sobre superficies claras. */
  tone?: 'default' | 'light'
  className?: string
}

export function BrandMark({ tone = 'default', className = '' }: BrandMarkProps) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <span
        className={
          'grid size-11 shrink-0 place-items-center rounded-md bg-surface text-primary ' +
          (tone === 'default' ? 'border border-outline' : '')
        }
      >
        <HeartMark className="size-5.5" />
      </span>
      <span
        className={
          'font-display text-title font-semibold tracking-[-0.1px] ' +
          (tone === 'light' ? 'text-white' : 'text-on-surface')
        }
      >
        Consultorio obstétrico
      </span>
    </div>
  )
}
