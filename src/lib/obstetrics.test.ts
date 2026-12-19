import { describe, expect, it } from 'vitest'
import { addDays, daysBetween, formatDateDMY, limaDayRange, relativeDays } from './dates'
import { edadGestacional, esATermino, fechaProbableParto, formatoSSD, trimestre } from './obstetrics'

describe('edadGestacional', () => {
  it('es 0+0 el mismo día de la FUR', () => {
    expect(edadGestacional('2026-05-01', '2026-05-01')).toEqual({ semanas: 0, dias: 0, totalDias: 0 })
  })

  it('cambia de semana al séptimo día', () => {
    expect(formatoSSD(edadGestacional('2026-05-01', '2026-05-07')!)).toBe('0+6')
    expect(formatoSSD(edadGestacional('2026-05-01', '2026-05-08')!)).toBe('1+0')
  })

  it('calcula 32+4 (228 días)', () => {
    const fur = addDays('2026-12-19', -228)
    expect(formatoSSD(edadGestacional(fur, '2026-12-19')!)).toBe('32+4')
  })

  it('cruza años bisiestos sin desfase', () => {
    // 2028 es bisiesto: del 01/02 al 01/03 hay 29 días.
    expect(edadGestacional('2028-02-01', '2028-03-01')!.totalDias).toBe(29)
  })

  it('devuelve null antes de la FUR', () => {
    expect(edadGestacional('2026-05-10', '2026-05-01')).toBeNull()
  })
})

describe('fechaProbableParto', () => {
  it('usa FUR + 280 días (regla de Naegele)', () => {
    expect(fechaProbableParto('2026-03-26')).toBe('2026-12-31')
  })

  it('prefiere la FPP ecográfica', () => {
    expect(fechaProbableParto('2026-03-26', '2027-01-04')).toBe('2027-01-04')
  })

  it('maneja un 29 de febrero', () => {
    expect(fechaProbableParto('2027-05-25')).toBe('2028-02-29')
  })
})

describe('trimestre y término', () => {
  it('ubica los límites de trimestre', () => {
    expect(trimestre(13)).toBe(1)
    expect(trimestre(14)).toBe(2)
    expect(trimestre(27)).toBe(2)
    expect(trimestre(28)).toBe(3)
  })

  it('considera a término desde 37+0', () => {
    expect(esATermino(37 * 7 - 1)).toBe(false)
    expect(esATermino(37 * 7)).toBe(true)
  })
})

describe('fechas', () => {
  it('formatea DD/MM/YYYY', () => {
    expect(formatDateDMY('2027-01-08')).toBe('08/01/2027')
  })

  it('calcula el rango de un día en Lima (UTC−5)', () => {
    expect(limaDayRange('2026-12-31')).toEqual({
      start: '2026-12-31T00:00:00-05:00',
      end: '2027-01-01T00:00:00-05:00',
    })
  })

  it('cuenta días y los expresa en texto', () => {
    expect(daysBetween('2026-12-19', '2026-12-31')).toBe(12)
    expect(relativeDays(12)).toBe('en 12 días')
    expect(relativeDays(1)).toBe('mañana')
    expect(relativeDays(0)).toBe('hoy')
  })
})
