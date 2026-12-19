import { Navigate, Outlet, useLocation } from 'react-router'
import { HeartMark } from '../components/icons'
import { useAuth } from './auth-context'

export function SessionLoading() {
  return (
    <div className="grid min-h-dvh place-items-center bg-canvas" role="status" aria-live="polite">
      <div className="flex flex-col items-center gap-3 text-on-surface-muted">
        <span className="grid size-11 animate-pulse place-items-center rounded-md border border-outline bg-surface text-primary">
          <HeartMark className="size-5" />
        </span>
        <span className="text-caption">Cargando…</span>
      </div>
    </div>
  )
}

/** Solo deja pasar con sesión; si no, manda a /login recordando a dónde iba. */
export function RequireAuth() {
  const { session, loading } = useAuth()
  const location = useLocation()

  if (loading) return <SessionLoading />
  if (!session) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  return <Outlet />
}

/** Páginas públicas (login): con sesión activa se va directo al panel. */
export function RedirectIfAuthenticated() {
  const { session, loading } = useAuth()

  if (loading) return <SessionLoading />
  if (session) return <Navigate to="/agenda" replace />
  return <Outlet />
}
