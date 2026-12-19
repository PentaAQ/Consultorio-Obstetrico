import { useQuery } from '@tanstack/react-query'
import { daysBetween, isoDateInLima, limaDayRange } from '../../lib/dates'
import { DIAS_A_TERMINO, edadGestacional, type EdadGestacional } from '../../lib/obstetrics'
import { supabase } from '../../lib/supabase'
import type { Database } from '../../lib/database.types'

export type EstadoCita = Database['public']['Enums']['estado_cita']

export type CitaAgenda = {
  id: string
  inicio: string
  motivo: string
  estado: EstadoCita
  pacienteId: string
  paciente: string
  /** Edad gestacional el día de la cita; null si no hay embarazo en curso. */
  edadGestacional: EdadGestacional | null
  posparto: boolean
}

export type Gestante = {
  embarazoId: string
  pacienteId: string
  paciente: string
  fpp: string
  edadGestacional: EdadGestacional
}

export type ItemRevision =
  | { tipo: 'termino'; id: string; pacienteId: string; paciente: string; edadGestacional: EdadGestacional; fpp: string }
  | { tipo: 'recordatorio'; id: string; pacienteId: string; paciente: string; texto: string }
  | { tipo: 'examen'; id: string; pacienteId: string; paciente: string; examen: string; diasEsperando: number }

const nombreCompleto = (nombres: string | null, apellidos: string | null) =>
  [nombres, apellidos?.split(' ')[0]].filter(Boolean).join(' ')

function unwrap<T>(result: { data: T | null; error: { message: string } | null }): T {
  if (result.error) throw new Error(result.error.message)
  return result.data as T
}

/** Clave de caché por día: al cambiar de día en Lima, los datos se vuelven a pedir. */
export const agendaKeys = {
  all: ['agenda'] as const,
  day: (iso: string) => [...agendaKeys.all, iso] as const,
}

export function useHoy() {
  return isoDateInLima()
}

export function useAgendaDelDia(dia: string) {
  return useQuery({
    queryKey: [...agendaKeys.day(dia), 'citas'],
    queryFn: async (): Promise<CitaAgenda[]> => {
      const { start, end } = limaDayRange(dia)
      const rows = unwrap(
        await supabase
          .from('v_agenda')
          .select('id, inicio, motivo, estado, paciente_id, nombres, apellidos, fur, estado_embarazo')
          .gte('inicio', start)
          .lt('inicio', end)
          .neq('estado', 'cancelada')
          .order('inicio'),
      )
      return rows.map((r) => {
        const enCurso = r.estado_embarazo === 'en_curso' && r.fur
        return {
          id: r.id!,
          inicio: r.inicio!,
          motivo: r.motivo!,
          estado: r.estado!,
          pacienteId: r.paciente_id!,
          paciente: nombreCompleto(r.nombres, r.apellidos),
          edadGestacional: enCurso ? edadGestacional(r.fur!, dia) : null,
          posparto: r.estado_embarazo === 'posparto',
        }
      })
    },
  })
}

export function useGestantes(dia: string) {
  return useQuery({
    queryKey: [...agendaKeys.day(dia), 'gestantes'],
    queryFn: async (): Promise<Gestante[]> => {
      const rows = unwrap(
        await supabase.from('v_gestantes').select('embarazo_id, paciente_id, nombres, apellidos, fur, fpp').order('fpp'),
      )
      return rows.map((r) => ({
        embarazoId: r.embarazo_id!,
        pacienteId: r.paciente_id!,
        paciente: nombreCompleto(r.nombres, r.apellidos),
        fpp: r.fpp!,
        edadGestacional: edadGestacional(r.fur!, dia)!,
      }))
    },
  })
}

export function useExamenesPendientes(dia: string) {
  return useQuery({
    queryKey: [...agendaKeys.day(dia), 'examenes'],
    queryFn: async () => {
      const rows = unwrap(
        await supabase
          .from('examenes')
          .select('id, nombre, solicitado_el, paciente_id, pacientes(nombres, apellidos)')
          .eq('estado', 'pendiente')
          .order('solicitado_el'),
      )
      return rows.map((r) => ({
        id: r.id,
        examen: r.nombre,
        pacienteId: r.paciente_id,
        paciente: nombreCompleto(r.pacientes?.nombres ?? null, r.pacientes?.apellidos ?? null),
        diasEsperando: daysBetween(r.solicitado_el, dia),
      }))
    },
  })
}

export function useRecordatorios(dia: string) {
  return useQuery({
    queryKey: [...agendaKeys.day(dia), 'recordatorios'],
    queryFn: async () => {
      const rows = unwrap(
        await supabase
          .from('recordatorios')
          .select('id, texto, paciente_id, pacientes(nombres, apellidos)')
          .eq('resuelto', false)
          .lte('para_fecha', dia)
          .order('para_fecha'),
      )
      return rows.map((r) => ({
        id: r.id,
        texto: r.texto,
        pacienteId: r.paciente_id,
        paciente: nombreCompleto(r.pacientes?.nombres ?? null, r.pacientes?.apellidos ?? null),
      }))
    },
  })
}

/** Lo que conviene revisar hoy: gestaciones a término primero, luego recordatorios y exámenes pendientes. */
export function construirRevision(
  gestantes: Gestante[],
  recordatorios: ReturnType<typeof useRecordatorios>['data'] = [],
  examenes: ReturnType<typeof useExamenesPendientes>['data'] = [],
): ItemRevision[] {
  const aTermino = gestantes
    .filter((g) => g.edadGestacional.totalDias >= DIAS_A_TERMINO)
    .sort((a, b) => b.edadGestacional.totalDias - a.edadGestacional.totalDias)
    .map<ItemRevision>((g) => ({
      tipo: 'termino',
      id: `t-${g.embarazoId}`,
      pacienteId: g.pacienteId,
      paciente: g.paciente,
      edadGestacional: g.edadGestacional,
      fpp: g.fpp,
    }))

  return [
    ...aTermino,
    ...recordatorios.map<ItemRevision>((r) => ({ tipo: 'recordatorio', ...r, id: `r-${r.id}` })),
    ...examenes.map<ItemRevision>((e) => ({ tipo: 'examen', ...e, id: `e-${e.id}` })),
  ]
}
