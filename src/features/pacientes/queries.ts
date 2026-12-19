import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { supabase } from '../../lib/supabase'

export type PacienteResultado = { id: string; nombres: string; apellidos: string; dni: string }

/** Igual que la columna `busqueda` de la BD: minúsculas y sin tildes. */
export function normalizarBusqueda(texto: string) {
  return texto
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim()
}

/** Escapa los comodines de LIKE para que se busquen literalmente. */
const escapeLike = (texto: string) => texto.replace(/[\\%_]/g, (c) => `\\${c}`)

export function useBuscarPacientes(termino: string) {
  const q = normalizarBusqueda(termino)
  const esDni = /^\d+$/.test(q)
  const habilitado = esDni ? q.length >= 3 : q.length >= 2

  return useQuery({
    queryKey: ['pacientes', 'buscar', q],
    enabled: habilitado,
    placeholderData: keepPreviousData,
    staleTime: 30_000,
    queryFn: async (): Promise<PacienteResultado[]> => {
      const base = supabase.from('pacientes').select('id, nombres, apellidos, dni').order('apellidos').limit(8)
      const { data, error } = esDni
        ? await base.like('dni', `${escapeLike(q)}%`)
        : await base.ilike('busqueda', `%${escapeLike(q)}%`)
      if (error) throw new Error(error.message)
      return data
    },
  })
}

export function usePaciente(id: string | undefined) {
  return useQuery({
    queryKey: ['pacientes', id],
    enabled: !!id,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('pacientes')
        .select('id, nombres, apellidos, dni')
        .eq('id', id!)
        .maybeSingle()
      if (error) throw new Error(error.message)
      return data
    },
  })
}
