import { useState, type ComponentType, type SVGProps } from 'react'
import { NavLink, useNavigate } from 'react-router'
import { useAuth } from '../auth/auth-context'
import { supabase } from '../lib/supabase'
import { AgendaIcon, CalendarIcon, HeartMark, LogOutIcon, PrescriptionIcon, SpinnerIcon, UsersIcon } from './icons'

type NavItem = { to: string; label: string; icon: ComponentType<SVGProps<SVGSVGElement>> }

const NAV_ITEMS: NavItem[] = [
  { to: '/agenda', label: 'Agenda de hoy', icon: AgendaIcon },
  { to: '/pacientes', label: 'Pacientes', icon: UsersIcon },
  { to: '/recetas', label: 'Recetas', icon: PrescriptionIcon },
  { to: '/calendario', label: 'Calendario', icon: CalendarIcon },
]

function useSignOut() {
  const navigate = useNavigate()
  const [signingOut, setSigningOut] = useState(false)
  async function signOut() {
    setSigningOut(true)
    await supabase.auth.signOut()
    navigate('/login', { replace: true })
  }
  return { signOut, signingOut }
}

function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <span
        aria-hidden="true"
        className="grid size-10 shrink-0 place-items-center rounded-md bg-primary-soft text-on-primary-soft"
      >
        <HeartMark className="size-5" />
      </span>
      <span className="min-w-0">
        <span className="block font-display text-title leading-tight font-semibold text-balance text-on-surface">
          Consultorio obstétrico
        </span>
        {!compact && <span className="block text-caption text-on-surface-muted">Panel de la obstetra</span>}
      </span>
    </div>
  )
}

function navClass({ isActive }: { isActive: boolean }) {
  return (
    'flex min-h-11 shrink-0 items-center gap-3 rounded-md px-3 text-body transition-colors duration-120 ease-state ' +
    (isActive
      ? 'bg-primary-soft font-semibold text-on-primary-soft'
      : 'font-medium text-on-surface-muted hover:bg-surface-subtle hover:text-on-surface')
  )
}

function NavLinks({ orientation }: { orientation: 'vertical' | 'horizontal' }) {
  return (
    <ul className={orientation === 'vertical' ? 'flex flex-col gap-1' : 'flex gap-1'}>
      {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
        <li key={to}>
          <NavLink to={to} className={navClass}>
            <Icon className="size-5 shrink-0" />
            <span className="whitespace-nowrap">{label}</span>
          </NavLink>
        </li>
      ))}
    </ul>
  )
}

function initials(email: string) {
  return (email.split('@')[0] ?? '').slice(0, 2).toUpperCase() || 'CO'
}

/** Barra lateral fija de 264px (≥1024px). */
export function Sidebar() {
  const { session } = useAuth()
  const { signOut, signingOut } = useSignOut()
  const email = session?.user.email ?? ''

  return (
    <aside className="sticky top-0 hidden h-dvh w-[264px] shrink-0 flex-col border-r border-outline bg-surface px-4 py-6 lg:flex">
      <div className="px-2">
        <Brand />
      </div>

      <nav aria-label="Navegación principal" className="mt-8">
        <NavLinks orientation="vertical" />
      </nav>

      <div className="mt-auto border-t border-outline pt-4">
        <div className="flex items-center gap-3 px-2">
          <span
            aria-hidden="true"
            className="grid size-9 shrink-0 place-items-center rounded-full bg-primary-soft text-caption font-semibold text-on-primary-soft"
          >
            {initials(email)}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-body font-semibold text-on-surface">Obstetra</span>
            <span className="block truncate text-caption text-on-surface-muted" title={email}>
              {email}
            </span>
          </span>
        </div>
        <button
          type="button"
          onClick={signOut}
          disabled={signingOut}
          className="mt-3 flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-md px-3 text-body font-medium text-on-surface-muted transition-colors duration-120 ease-state hover:bg-status-error-bg hover:text-status-error-text disabled:opacity-60"
        >
          {signingOut ? <SpinnerIcon className="size-5 animate-spin" /> : <LogOutIcon className="size-5" />}
          {signingOut ? 'Cerrando sesión…' : 'Cerrar sesión'}
        </button>
      </div>
    </aside>
  )
}

/** Cabecera compacta para móvil y tablet (<1024px): marca, salir y menú desplazable. */
export function MobileHeader() {
  const { signOut, signingOut } = useSignOut()

  return (
    <header className="sticky top-0 z-20 border-b border-outline bg-surface lg:hidden">
      <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6">
        <Brand compact />
        <button
          type="button"
          onClick={signOut}
          disabled={signingOut}
          aria-label="Cerrar sesión"
          className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-md border border-outline-strong text-on-surface-muted transition-colors duration-120 hover:border-primary hover:text-primary-hover disabled:opacity-60"
        >
          {signingOut ? <SpinnerIcon className="size-5 animate-spin" /> : <LogOutIcon className="size-5" />}
        </button>
      </div>
      <nav
        aria-label="Navegación principal"
        className="overflow-x-auto px-3 pb-2 [scrollbar-width:none] sm:px-5 [&::-webkit-scrollbar]:hidden"
      >
        <NavLinks orientation="horizontal" />
      </nav>
    </header>
  )
}
