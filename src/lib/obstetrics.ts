import { addDays, daysBetween } from './dates'

/** Duración de referencia de la gestación (regla de Naegele): 280 días = 40+0. */
export const DIAS_GESTACION_TERMINO = 280
/** 37+0 semanas: a partir de aquí la gestación es a término. */
export const DIAS_A_TERMINO = 37 * 7

export type EdadGestacional = { semanas: number; dias: number; totalDias: number }

/** Edad gestacional a una fecha, desde la FUR (ambas ISO YYYY-MM-DD). null si la fecha es anterior a la FUR. */
export function edadGestacional(fur: string, fecha: string): EdadGestacional | null {
  const totalDias = daysBetween(fur, fecha)
  if (totalDias < 0) return null
  return { semanas: Math.floor(totalDias / 7), dias: totalDias % 7, totalDias }
}

/** Formato clínico SS+D, p. ej. "32+4". */
export function formatoSSD(eg: Pick<EdadGestacional, 'semanas' | 'dias'>): string {
  return `${eg.semanas}+${eg.dias}`
}

/** Fecha probable de parto: la ecográfica si existe; si no, FUR + 280 días. */
export function fechaProbableParto(fur: string, fppEcografica?: string | null): string {
  return fppEcografica ?? addDays(fur, DIAS_GESTACION_TERMINO)
}

export type Trimestre = 1 | 2 | 3

/** 1.º: hasta 13+6 · 2.º: 14+0 a 27+6 · 3.º: desde 28+0. */
export function trimestre(semanas: number): Trimestre {
  if (semanas < 14) return 1
  if (semanas < 28) return 2
  return 3
}

export function esATermino(totalDias: number): boolean {
  return totalDias >= DIAS_A_TERMINO
}
