import type { Session } from '@supabase/supabase-js'
import { createContext, use } from 'react'

export type AuthState = {
  session: Session | null
  /** true mientras se recupera la sesión guardada al abrir la app. */
  loading: boolean
}

export const AuthContext = createContext<AuthState | null>(null)

export function useAuth(): AuthState {
  const ctx = use(AuthContext)
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>')
  return ctx
}
