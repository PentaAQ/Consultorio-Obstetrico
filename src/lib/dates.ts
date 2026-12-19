/*
 * Fechas del consultorio: siempre en hora de Lima (UTC−5, sin horario de verano).
 * Las fechas "de calendario" (FUR, FPP) se manejan como texto ISO YYYY-MM-DD,
 * igual que las devuelve Postgres para columnas `date`, para evitar corrimientos de zona horaria.
 */
export const TIME_ZONE = 'America/Lima'
const LIMA_OFFSET = '-05:00'

const MS_PER_DAY = 86_400_000

/** "YYYY-MM-DD" de un instante, visto en Lima. */
export function isoDateInLima(instant: Date = new Date()): string {
  // en-CA formatea como YYYY-MM-DD.
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(instant)
}

/** Días entre dos fechas ISO (b − a). Usa UTC puro: sin efectos de zona horaria. */
export function daysBetween(a: string, b: string): number {
  return Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / MS_PER_DAY)
}

/** Suma días a una fecha ISO. */
export function addDays(iso: string, days: number): string {
  return new Date(Date.parse(`${iso}T00:00:00Z`) + days * MS_PER_DAY).toISOString().slice(0, 10)
}

/** Límites [inicio, fin) de un día de Lima como instantes ISO, para filtrar timestamptz. */
export function limaDayRange(isoDate: string): { start: string; end: string } {
  return {
    start: `${isoDate}T00:00:00${LIMA_OFFSET}`,
    end: `${addDays(isoDate, 1)}T00:00:00${LIMA_OFFSET}`,
  }
}

/** DD/MM/YYYY (formato clínico del sistema). */
export function formatDateDMY(iso: string): string {
  const [y, m, d] = iso.split('-')
  return `${d}/${m}/${y}`
}

/** HH:mm en Lima, 24 h. */
export function formatTimeLima(instant: string | Date): string {
  return new Intl.DateTimeFormat('es-PE', {
    timeZone: TIME_ZONE,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(new Date(instant))
}

/** "Sábado 19 de diciembre" */
export function formatLongDay(iso: string): string {
  const text = new Intl.DateTimeFormat('es-PE', {
    timeZone: 'UTC',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date(`${iso}T00:00:00Z`))
  return capitalize(text.replace(',', ''))
}

/** "19 de diciembre de 2026" */
export function formatLongDate(iso: string): string {
  return new Intl.DateTimeFormat('es-PE', {
    timeZone: 'UTC',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(`${iso}T00:00:00Z`))
}

/** Saludo según la hora en Lima. */
export function greetingFor(instant: Date = new Date()): string {
  const hour = Number(
    new Intl.DateTimeFormat('en-US', { timeZone: TIME_ZONE, hour: 'numeric', hourCycle: 'h23' }).format(instant),
  )
  if (hour < 12) return 'Buenos días'
  if (hour < 19) return 'Buenas tardes'
  return 'Buenas noches'
}

/** "hoy", "mañana", "en 12 días", "hace 3 días" */
export function relativeDays(days: number): string {
  if (days === 0) return 'hoy'
  if (days === 1) return 'mañana'
  if (days === -1) return 'ayer'
  return days > 0 ? `en ${days} días` : `hace ${-days} días`
}

function capitalize(text: string) {
  return text.charAt(0).toUpperCase() + text.slice(1)
}
