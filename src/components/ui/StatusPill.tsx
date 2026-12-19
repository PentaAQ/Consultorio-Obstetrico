import type { EstadoCita } from '../../features/agenda/queries'

/* Pares semánticos del sistema (contraste ≥ 4.5:1):
 * verde = atendida · ciruela = en consulta · ámbar = en espera · gris cálido = pendiente/cerrado */
const ESTILOS: Record<EstadoCita, { label: string; className: string; dot: string }> = {
  atendida: { label: 'Atendida', className: 'bg-status-success-bg text-status-success-text', dot: 'bg-status-success-text' },
  en_consulta: { label: 'En consulta', className: 'bg-status-plum-bg text-status-plum-text', dot: 'bg-status-plum-text' },
  en_espera: { label: 'En espera', className: 'bg-status-amber-bg text-status-amber-text', dot: 'bg-status-amber-text' },
  pendiente: { label: 'Pendiente', className: 'bg-status-neutral-bg text-status-neutral-text', dot: 'bg-status-neutral-text' },
  cancelada: { label: 'Cancelada', className: 'bg-status-neutral-bg text-status-neutral-text', dot: 'bg-status-neutral-text' },
}

export function StatusPill({ estado }: { estado: EstadoCita }) {
  const s = ESTILOS[estado]
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-caption font-semibold ${s.className}`}
    >
      <span
        aria-hidden="true"
        className={`size-1.5 rounded-full ${s.dot} ${estado === 'en_consulta' ? 'motion-safe:animate-pulse' : ''}`}
      />
      {s.label}
    </span>
  )
}
