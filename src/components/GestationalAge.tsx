import { DIAS_A_TERMINO, DIAS_GESTACION_TERMINO, formatoSSD, type EdadGestacional } from '../lib/obstetrics'

type GestationalAgeProps = {
  edad: EdadGestacional
  /** Muestra la regla de 40 semanas bajo la cifra. */
  ruler?: boolean
  className?: string
}

/**
 * Edad gestacional en formato clínico SS+D, con una regla fina de 40 semanas
 * marcada en los límites de trimestre (14 y 28 semanas). Es la firma visual del producto:
 * de un vistazo se ve en qué tramo del embarazo está cada paciente.
 */
export function GestationalAge({ edad, ruler = true, className = '' }: GestationalAgeProps) {
  const aTermino = edad.totalDias >= DIAS_A_TERMINO
  const progreso = Math.min(edad.totalDias / DIAS_GESTACION_TERMINO, 1)
  const label = `${edad.semanas} semanas y ${edad.dias} ${edad.dias === 1 ? 'día' : 'días'}${aTermino ? ', a término' : ''}`

  return (
    <span className={`inline-flex flex-col gap-1.5 ${className}`}>
      <span className="sr-only">{label}</span>
      <span
        aria-hidden="true"
        className={`text-body font-medium tabular-nums ${aTermino ? 'text-status-amber-text' : 'text-on-surface'}`}
      >
        {formatoSSD(edad)}
      </span>
      {ruler && (
        <span aria-hidden="true" className="relative block h-1 w-14 overflow-hidden rounded-full bg-outline">
          <span
            className={`absolute inset-y-0 left-0 rounded-full ${aTermino ? 'bg-status-amber-text' : 'bg-primary/70'}`}
            style={{ width: `${progreso * 100}%` }}
          />
          {/* límites de trimestre */}
          <span className="absolute inset-y-0 w-px bg-surface" style={{ left: `${(14 * 7 * 100) / DIAS_GESTACION_TERMINO}%` }} />
          <span className="absolute inset-y-0 w-px bg-surface" style={{ left: `${(28 * 7 * 100) / DIAS_GESTACION_TERMINO}%` }} />
        </span>
      )}
    </span>
  )
}
