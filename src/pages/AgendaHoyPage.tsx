import { useEffect, useMemo, useState, type CSSProperties, type ReactNode } from 'react'
import { Link } from 'react-router'
import { GestationalAge } from '../components/GestationalAge'
import { AgendaIcon, BellIcon, FlaskIcon, HeartMark, PlusIcon } from '../components/icons'
import { PatientSearch } from '../components/PatientSearch'
import { buttonClasses } from '../components/ui/button-styles'
import { Card, CardHeader } from '../components/ui/Card'
import { EmptyState, ErrorState, Skeleton } from '../components/ui/Feedback'
import { StatusPill } from '../components/ui/StatusPill'
import {
  construirRevision,
  useAgendaDelDia,
  useExamenesPendientes,
  useGestantes,
  useHoy,
  useRecordatorios,
  type CitaAgenda,
  type Gestante,
  type ItemRevision,
} from '../features/agenda/queries'
import { daysBetween, formatDateDMY, formatLongDate, formatLongDay, formatTimeLima, greetingFor, relativeDays } from '../lib/dates'
import { DIAS_A_TERMINO, formatoSSD } from '../lib/obstetrics'

/** Hora actual, refrescada cada minuto (para el saludo y la cita en curso). */
function useNow() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60_000)
    return () => clearInterval(id)
  }, [])
  return now
}

/** Entrada escalonada de los bloques (40 ms entre cada uno). */
const enter = (index: number): { className: string; style: CSSProperties } => ({
  className: 'motion-safe:animate-surface-enter',
  style: { animationDelay: `${index * 40}ms` },
})

/** La cita "foco": la que está en consulta; si no hay, la siguiente que no se ha atendido. */
function citaEnFoco(citas: CitaAgenda[]): string | undefined {
  return (citas.find((c) => c.estado === 'en_consulta') ?? citas.find((c) => c.estado !== 'atendida'))?.id
}

const pacienteLink =
  'rounded-sm font-semibold text-primary-hover underline-offset-4 hover:underline focus-visible:outline-2'

export function AgendaHoyPage() {
  const now = useNow()
  const hoy = useHoy()
  const agenda = useAgendaDelDia(hoy)
  const gestantes = useGestantes(hoy)
  const examenes = useExamenesPendientes(hoy)
  const recordatorios = useRecordatorios(hoy)

  const citas = agenda.data ?? []
  const atendidas = citas.filter((c) => c.estado === 'atendida').length
  const aTermino = (gestantes.data ?? []).filter((g) => g.edadGestacional.totalDias >= DIAS_A_TERMINO).length

  return (
    <div className="flex flex-col gap-6">
      {/* z-20: el desplegable de resultados debe quedar sobre los bloques animados de abajo. */}
      <div {...enter(0)} className={`relative z-20 ${enter(0).className}`}>
        <PatientSearch />
      </div>

      <header {...enter(1)} className={`flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between ${enter(1).className}`}>
        <div>
          <h1 className="font-display text-headline-md font-semibold text-on-surface sm:text-headline-lg">
            {greetingFor(now)}
          </h1>
          <p className="mt-1 text-body text-on-surface-muted">
            {formatLongDay(hoy)}
            {' · '}
            {agenda.isPending ? (
              <Skeleton className="inline-block h-3.5 w-32 align-middle" />
            ) : (
              `${citas.length} ${citas.length === 1 ? 'cita programada' : 'citas programadas'}`
            )}
          </p>
        </div>
        <Link to="/citas/nueva" className={buttonClasses('primary', 'self-start px-5 sm:self-auto')}>
          <PlusIcon className="size-4" />
          Nueva cita
        </Link>
      </header>

      <section aria-label="Resumen del día" className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatTile
          index={2}
          label="Citas de hoy"
          value={agenda.data && citas.length}
          detail={
            citas.length > 0 && (
              <span className="flex items-center gap-2">
                <span aria-hidden="true" className="h-1 w-12 overflow-hidden rounded-full bg-outline">
                  <span className="block h-full rounded-full bg-status-success-text" style={{ width: `${(atendidas / citas.length) * 100}%` }} />
                </span>
                <span className="tabular-nums">
                  {atendidas} de {citas.length} atendidas
                </span>
              </span>
            )
          }
        />
        <StatTile index={3} label="Gestantes en control" value={gestantes.data?.length} />
        <StatTile
          index={4}
          label="Con 37 semanas o más"
          value={gestantes.data && aTermino}
          tone={aTermino > 0 ? 'amber' : 'default'}
          detail={aTermino > 0 && 'Gestación a término'}
        />
        <StatTile
          index={5}
          label="Resultados pendientes"
          value={examenes.data?.length}
          detail={examenes.data && examenes.data.length > 0 && 'Exámenes sin resultado'}
        />
      </section>

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-3">
        <Card {...enter(6)} aria-labelledby="agenda-title" className={`overflow-hidden xl:col-span-2 ${enter(6).className}`}>
          <CardHeader
            titleId="agenda-title"
            title="Agenda de hoy"
            meta={<span className="tabular-nums">{formatLongDate(hoy)}</span>}
            className="border-b border-outline px-6 py-5"
          />
          <AgendaContent query={agenda} focoId={citaEnFoco(citas)} />
        </Card>

        <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-2 xl:grid-cols-1">
          <Card {...enter(7)} aria-labelledby="revisar-title" className={`p-6 ${enter(7).className}`}>
            <CardHeader titleId="revisar-title" title="Para revisar hoy" />
            <ParaRevisar
              isPending={gestantes.isPending || examenes.isPending || recordatorios.isPending}
              isError={gestantes.isError || examenes.isError || recordatorios.isError}
              onRetry={() => {
                void gestantes.refetch()
                void examenes.refetch()
                void recordatorios.refetch()
              }}
              items={construirRevision(gestantes.data ?? [], recordatorios.data, examenes.data)}
            />
          </Card>

          <Card {...enter(8)} aria-labelledby="partos-title" className={`p-6 ${enter(8).className}`}>
            <CardHeader titleId="partos-title" title="Próximos partos probables" meta="FPP" />
            <ProximosPartos query={gestantes} hoy={hoy} />
          </Card>
        </div>
      </div>
    </div>
  )
}

/* ─── Indicadores ────────────────────────────────────────────────────────── */

function StatTile({
  index,
  label,
  value,
  detail,
  tone = 'default',
}: {
  index: number
  label: string
  value: number | undefined | false
  detail?: ReactNode
  tone?: 'default' | 'amber'
}) {
  const amber = tone === 'amber'
  return (
    <div
      {...enter(index)}
      className={`flex flex-col gap-1 rounded-card border p-5 ${amber ? 'border-status-amber-text/20 bg-status-amber-bg' : 'border-outline bg-surface'} ${enter(index).className}`}
    >
      <span className={`text-body ${amber ? 'text-status-amber-text' : 'text-on-surface-muted'}`}>{label}</span>
      {value === undefined || value === false ? (
        <Skeleton className="my-1.5 h-7 w-12" />
      ) : (
        <span className={`font-display text-headline-lg font-semibold tabular-nums ${amber ? 'text-status-amber-text' : 'text-on-surface'}`}>
          {value}
        </span>
      )}
      <span className={`min-h-4 text-caption ${amber ? 'text-status-amber-text' : 'text-on-surface-muted'}`}>{detail}</span>
    </div>
  )
}

/* ─── Agenda ─────────────────────────────────────────────────────────────── */

function SemanasCell({ cita }: { cita: CitaAgenda }) {
  if (cita.edadGestacional) return <GestationalAge edad={cita.edadGestacional} />
  if (cita.posparto) return <span className="text-body text-on-surface">Posparto</span>
  return <span className="text-body text-on-surface-muted">—</span>
}

function AgendaContent({ query, focoId }: { query: ReturnType<typeof useAgendaDelDia>; focoId?: string }) {
  if (query.isPending) {
    return (
      <div className="flex flex-col divide-y divide-outline">
        {Array.from({ length: 5 }, (_, i) => (
          <div key={i} className="flex items-center gap-6 px-6 py-4">
            <Skeleton className="h-4 w-10" />
            <Skeleton className="h-4 w-36" />
            <Skeleton className="hidden h-4 w-12 sm:block" />
            <Skeleton className="hidden h-4 w-40 md:block" />
            <Skeleton className="ml-auto h-6 w-20 rounded-full" />
          </div>
        ))}
      </div>
    )
  }
  if (query.isError) return <ErrorState onRetry={() => void query.refetch()}>No pudimos cargar la agenda de hoy.</ErrorState>

  const citas = query.data
  if (citas.length === 0) {
    return (
      <EmptyState icon={<AgendaIcon className="size-5" />} title="No tienes citas programadas para hoy">
        Las citas que agendes para hoy aparecerán aquí en orden de llegada.
      </EmptyState>
    )
  }

  return (
    <>
      {/* Tabla: tablet y escritorio */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-outline bg-surface-subtle">
              {['Hora', 'Paciente', 'Semanas', 'Motivo', 'Estado'].map((h) => (
                <th key={h} scope="col" className="px-4 py-3 text-caption font-semibold text-on-surface-muted first:pl-6 last:pr-6">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-outline">
            {citas.map((c) => {
              const foco = c.id === focoId
              return (
                <tr
                  key={c.id}
                  aria-current={foco ? 'time' : undefined}
                  className={`transition-colors duration-120 hover:bg-surface-subtle ${c.estado === 'atendida' ? 'text-on-surface-muted' : ''}`}
                >
                  <td className="relative py-3.5 pr-4 pl-6 align-middle">
                    {foco && <span aria-hidden="true" className="absolute inset-y-2 left-0 w-0.5 rounded-r-full bg-primary" />}
                    <span className={`text-body tabular-nums ${foco ? 'font-semibold text-on-surface' : ''}`}>
                      {formatTimeLima(c.inicio)}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <Link to={`/pacientes/${c.pacienteId}`} className={`text-body ${pacienteLink}`}>
                      {c.paciente}
                    </Link>
                  </td>
                  <td className="px-4 py-3.5">
                    <SemanasCell cita={c} />
                  </td>
                  <td className="px-4 py-3.5 text-body text-on-surface">{c.motivo}</td>
                  <td className="py-3.5 pr-6 pl-4">
                    <StatusPill estado={c.estado} />
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Lista: móvil */}
      <ul className="divide-y divide-outline md:hidden">
        {citas.map((c) => {
          const foco = c.id === focoId
          return (
            <li key={c.id} aria-current={foco ? 'time' : undefined} className="relative flex gap-4 px-5 py-4">
              {foco && <span aria-hidden="true" className="absolute inset-y-3 left-0 w-0.5 rounded-r-full bg-primary" />}
              <span className={`w-11 shrink-0 pt-0.5 text-body tabular-nums ${foco ? 'font-semibold text-on-surface' : 'text-on-surface-muted'}`}>
                {formatTimeLima(c.inicio)}
              </span>
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <div className="flex items-start justify-between gap-3">
                  <Link to={`/pacientes/${c.pacienteId}`} className={`truncate text-body ${pacienteLink}`}>
                    {c.paciente}
                  </Link>
                  <StatusPill estado={c.estado} />
                </div>
                <p className="text-body text-on-surface-muted">
                  {c.motivo}
                  {c.edadGestacional && <span className="tabular-nums"> · {formatoSSD(c.edadGestacional)} sem</span>}
                  {c.posparto && ' · Posparto'}
                </p>
              </div>
            </li>
          )
        })}
      </ul>
    </>
  )
}

/* ─── Para revisar hoy ───────────────────────────────────────────────────── */

const REVISION_VISIBLE = 4

function ParaRevisar({
  items,
  isPending,
  isError,
  onRetry,
}: {
  items: ItemRevision[]
  isPending: boolean
  isError: boolean
  onRetry: () => void
}) {
  const [expanded, setExpanded] = useState(false)

  if (isPending) {
    return (
      <div className="mt-4 flex flex-col gap-2">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-[72px] w-full rounded-md" />
        ))}
      </div>
    )
  }
  if (isError) return <ErrorState onRetry={onRetry} />
  if (items.length === 0) {
    return (
      <EmptyState icon={<HeartMark className="size-5" />} title="Todo en orden">
        No hay alertas ni pendientes para hoy.
      </EmptyState>
    )
  }

  return (
    <>
    <ul id="revision-lista" className="mt-4 flex flex-col gap-2">
      {(expanded ? items : items.slice(0, REVISION_VISIBLE)).map((item) => (
        <li key={item.id}>
          {item.tipo === 'termino' ? (
            <div className="flex flex-col gap-1 rounded-md bg-status-amber-bg p-3">
              <div className="flex items-center justify-between gap-2">
                <Link to={`/pacientes/${item.pacienteId}`} className={`${pacienteLink} text-body text-status-amber-text`}>
                  {item.paciente}
                </Link>
                <span className="text-caption font-semibold text-status-amber-text tabular-nums">
                  {formatoSSD(item.edadGestacional)} sem
                </span>
              </div>
              <p className="text-body text-status-amber-text">
                Gestación a término (FPP {formatDateDMY(item.fpp)}). Verificar signos de alarma y plan de parto.
              </p>
            </div>
          ) : (
            <div className="flex gap-3 rounded-md border border-outline bg-surface-subtle p-3">
              <span aria-hidden="true" className="mt-0.5 text-on-surface-muted">
                {item.tipo === 'examen' ? <FlaskIcon className="size-4" /> : <BellIcon className="size-4" />}
              </span>
              <div className="flex min-w-0 flex-col gap-1">
                <Link to={`/pacientes/${item.pacienteId}`} className={`${pacienteLink} self-start text-body`}>
                  {item.paciente}
                </Link>
                <p className="text-body text-on-surface-muted">
                  {item.tipo === 'examen'
                    ? `Falta resultado de ${item.examen.toLowerCase()} (solicitado ${relativeDays(-item.diasEsperando)}).`
                    : item.texto}
                </p>
              </div>
            </div>
          )}
        </li>
      ))}
    </ul>
    {items.length > REVISION_VISIBLE && (
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        aria-expanded={expanded}
        aria-controls="revision-lista"
        className="mt-3 min-h-11 w-full cursor-pointer rounded-md text-body font-semibold text-primary-hover transition-colors duration-120 hover:bg-primary-soft"
      >
        {expanded ? 'Ver menos' : `Ver ${items.length - REVISION_VISIBLE} más`}
      </button>
    )}
    </>
  )
}

/* ─── Próximos partos probables ──────────────────────────────────────────── */

function ProximosPartos({ query, hoy }: { query: ReturnType<typeof useGestantes>; hoy: string }) {
  const proximos = useMemo<Gestante[]>(
    () => (query.data ?? []).filter((g) => g.fpp >= hoy).slice(0, 5),
    [query.data, hoy],
  )

  if (query.isPending) {
    return (
      <div className="mt-4 flex flex-col gap-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex justify-between">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-4 w-20" />
          </div>
        ))}
      </div>
    )
  }
  if (query.isError) return <ErrorState onRetry={() => void query.refetch()} />
  if (proximos.length === 0) {
    return <EmptyState title="Sin partos próximos">No hay gestantes en control con FPP por venir.</EmptyState>
  }

  return (
    <ul className="mt-2 divide-y divide-outline">
      {proximos.map((g) => {
        const dias = daysBetween(hoy, g.fpp)
        return (
          <li key={g.embarazoId} className="flex items-center justify-between gap-3 py-2.5 last:pb-0">
            <Link to={`/pacientes/${g.pacienteId}`} className={`${pacienteLink} truncate text-body`}>
              {g.paciente}
            </Link>
            <span className="flex shrink-0 flex-col items-end">
              <span className="text-body text-on-surface tabular-nums">{formatDateDMY(g.fpp)}</span>
              <span className={`text-caption tabular-nums ${dias <= 14 ? 'font-semibold text-status-amber-text' : 'text-on-surface-muted'}`}>
                {relativeDays(dias)}
              </span>
            </span>
          </li>
        )
      })}
    </ul>
  )
}
