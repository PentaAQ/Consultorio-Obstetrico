import { useState } from 'react'
import { CalendarIcon, HeartMark } from '../components/icons'

function greeting(date: Date) {
  const hour = date.getHours()
  if (hour < 12) return 'Buenos días'
  if (hour < 19) return 'Buenas tardes'
  return 'Buenas noches'
}

/** Fecha en el formato clínico del sistema: DD/MM/YYYY, más el día de la semana. */
function formatToday(date: Date) {
  const weekday = new Intl.DateTimeFormat('es-PE', { weekday: 'long' }).format(date)
  const numeric = new Intl.DateTimeFormat('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(date)
  return `${weekday.charAt(0).toUpperCase()}${weekday.slice(1)}, ${numeric}`
}

export function AdminHome() {
  // Se fija al montar la página: el saludo no cambia en cada re-render.
  const [now] = useState(() => new Date())

  return (
    <div className="animate-surface-enter">
      <p className="flex items-center gap-2 text-caption font-semibold text-on-surface-muted tabular-nums">
        <CalendarIcon className="size-4" />
        {formatToday(now)}
      </p>
      <h1 className="mt-2 font-display text-headline-md font-semibold text-on-surface sm:text-headline-lg">
        {greeting(now)}
      </h1>

      <section className="mt-8 flex flex-col items-center rounded-card border border-outline bg-surface px-6 py-14 text-center">
        <span className="grid size-12 place-items-center rounded-full bg-primary-soft text-primary">
          <HeartMark className="size-6" />
        </span>
        <h2 className="mt-4 font-display text-headline-sm font-semibold text-on-surface">
          Tu panel está listo
        </h2>
        <p className="mt-2 max-w-[400px] text-body text-on-surface-muted">
          Aquí aparecerán la agenda, las pacientes y los controles prenatales a medida que se activen los módulos.
        </p>
      </section>
    </div>
  )
}
