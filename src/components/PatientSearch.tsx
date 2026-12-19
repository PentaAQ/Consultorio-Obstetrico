import { Combobox, ComboboxInput, ComboboxOption, ComboboxOptions } from '@headlessui/react'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { normalizarBusqueda, useBuscarPacientes, type PacienteResultado } from '../features/pacientes/queries'
import { ChevronRightIcon, SearchIcon, SpinnerIcon } from './icons'

function useDebounced<T>(value: T, ms: number) {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), ms)
    return () => clearTimeout(id)
  }, [value, ms])
  return debounced
}

export function PatientSearch() {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const debounced = useDebounced(query, 250)
  const { data = [], isFetching, isError, isPlaceholderData } = useBuscarPacientes(debounced)

  const q = normalizarBusqueda(query)
  const tooShort = q.length > 0 && q.length < (/^\d+$/.test(q) ? 3 : 2)
  const showPanel = q.length > 0
  // Resultados de una búsqueda anterior: se ven atenuados y no se pueden elegir
  // hasta que lleguen los del texto actual (evita abrir a la paciente equivocada).
  const stale = isPlaceholderData || normalizarBusqueda(debounced) !== q

  function handleSelect(paciente: PacienteResultado | null) {
    if (!paciente) return
    setQuery('')
    navigate(`/pacientes/${paciente.id}`)
  }

  return (
    <Combobox<PacienteResultado | null> value={null} onChange={handleSelect} onClose={() => setQuery('')}>
      <div className="relative w-full max-w-md">
        <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-3.5 grid place-items-center text-on-surface-muted">
          {isFetching ? <SpinnerIcon className="size-4 animate-spin" /> : <SearchIcon className="size-4" />}
        </span>
        <ComboboxInput
          aria-label="Buscar paciente por nombre o DNI"
          placeholder="Buscar paciente por nombre o DNI"
          autoComplete="off"
          spellCheck={false}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="min-h-11 w-full rounded-md border border-outline bg-surface py-2.5 pr-4 pl-10 text-body text-on-surface outline-none transition-[border-color,box-shadow] duration-120 ease-state placeholder:text-on-surface-muted hover:border-outline-strong focus:border-primary focus:ring-3 focus:ring-primary-soft focus-visible:outline-none"
        />

        {showPanel && (
          <ComboboxOptions
            static
            className="absolute z-30 mt-2 w-full origin-top overflow-hidden rounded-card border border-outline bg-surface p-1.5 shadow-[0_8px_24px_-12px_rgb(35_31_32/0.18)] empty:hidden motion-safe:animate-surface-enter"
          >
            {tooShort && <p className="px-3 py-2.5 text-caption text-on-surface-muted">Sigue escribiendo para buscar…</p>}
            {!tooShort && !isError && data.length === 0 && (stale || isFetching) && (
              <p className="px-3 py-2.5 text-caption text-on-surface-muted">Buscando…</p>
            )}
            {!tooShort && isError && (
              <p className="px-3 py-2.5 text-caption text-status-error-text">No se pudo buscar. Inténtalo otra vez.</p>
            )}
            {!tooShort && !isError && !stale && !isFetching && data.length === 0 && (
              <p className="px-3 py-2.5 text-caption text-on-surface-muted">Sin resultados para “{query.trim()}”.</p>
            )}
            {!tooShort &&
              data.map((p) => (
                <ComboboxOption
                  key={p.id}
                  value={p}
                  disabled={stale}
                  className="group flex data-disabled:cursor-wait data-disabled:opacity-50 min-h-11 cursor-pointer items-center justify-between gap-3 rounded-md px-3 py-2 data-focus:bg-primary-soft"
                >
                  <span className="min-w-0">
                    <span className="block truncate text-body font-semibold text-on-surface group-data-focus:text-on-primary-soft">
                      {p.nombres} {p.apellidos}
                    </span>
                    <span className="block text-caption text-on-surface-muted tabular-nums">DNI {p.dni}</span>
                  </span>
                  <ChevronRightIcon className="size-4 shrink-0 text-on-surface-muted opacity-0 group-data-focus:opacity-100" />
                </ComboboxOption>
              ))}
          </ComboboxOptions>
        )}
      </div>
    </Combobox>
  )
}
