import { Link, useParams } from 'react-router'
import { ChevronRightIcon, HeartMark } from '../components/icons'
import { buttonClasses } from '../components/ui/button-styles'
import { Card } from '../components/ui/Card'
import { Skeleton } from '../components/ui/Feedback'
import { usePaciente } from '../features/pacientes/queries'

type ProximamenteProps = { title: string; description: string }

export function ProximamentePage({ title, description }: ProximamenteProps) {
  return (
    <div className="flex flex-col gap-6 motion-safe:animate-surface-enter">
      <h1 className="font-display text-headline-md font-semibold text-on-surface sm:text-headline-lg">{title}</h1>
      <ComingSoonCard description={description} />
    </div>
  )
}

function ComingSoonCard({ description }: { description: string }) {
  return (
    <Card className="flex flex-col items-center px-6 py-14 text-center">
      <span className="grid size-12 place-items-center rounded-full bg-primary-soft text-primary">
        <HeartMark className="size-6" />
      </span>
      <span className="mt-4 rounded-full bg-status-neutral-bg px-2.5 py-1 text-caption font-semibold text-status-neutral-text">
        Próximamente
      </span>
      <p className="mt-3 max-w-[420px] text-body text-on-surface-muted">{description}</p>
      <Link to="/agenda" className={buttonClasses('secondary', 'mt-6')}>
        Volver a la agenda de hoy
      </Link>
    </Card>
  )
}

/** /pacientes/:id — muestra quién es la paciente mientras la historia clínica no exista. */
export function PacienteProximamentePage() {
  const { id } = useParams()
  const { data: paciente, isPending } = usePaciente(id)

  return (
    <div className="flex flex-col gap-6 motion-safe:animate-surface-enter">
      <nav aria-label="Ruta" className="flex items-center gap-1.5 text-caption text-on-surface-muted">
        <Link to="/pacientes" className="rounded-sm hover:text-on-surface hover:underline">
          Pacientes
        </Link>
        <ChevronRightIcon className="size-3.5" />
        <span aria-current="page" className="text-on-surface">
          Historia clínica
        </span>
      </nav>
      <div>
        {isPending ? (
          <Skeleton className="h-9 w-64" />
        ) : (
          <h1 className="font-display text-headline-md font-semibold text-on-surface sm:text-headline-lg">
            {paciente ? `${paciente.nombres} ${paciente.apellidos}` : 'Paciente no encontrada'}
          </h1>
        )}
        {paciente && <p className="mt-1 text-body text-on-surface-muted tabular-nums">DNI {paciente.dni}</p>}
      </div>
      <ComingSoonCard description="Aquí verás la historia clínica completa: controles prenatales, exámenes, ecografías y recetas de la paciente." />
    </div>
  )
}
