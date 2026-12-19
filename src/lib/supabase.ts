import { createClient, type SupportedStorage } from '@supabase/supabase-js'
import type { Database } from './database.types'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Faltan VITE_SUPABASE_URL o VITE_SUPABASE_PUBLISHABLE_KEY en el archivo .env')
}

/*
 * "Mantener sesión iniciada":
 *  - activado   → la sesión vive en localStorage (sobrevive al cerrar el navegador).
 *  - desactivado → la sesión vive en sessionStorage (se borra al cerrar la pestaña/navegador).
 * La preferencia se guarda en localStorage para saber dónde buscar la sesión al recargar.
 */
const REMEMBER_KEY = 'co.remember-session'

export function setRememberSession(remember: boolean) {
  localStorage.setItem(REMEMBER_KEY, remember ? '1' : '0')
}

function activeStorage(): Storage {
  return localStorage.getItem(REMEMBER_KEY) === '0' ? sessionStorage : localStorage
}

const sessionStorageAdapter: SupportedStorage = {
  getItem: (key) => activeStorage().getItem(key),
  setItem: (key, value) => {
    // Evita que quede una copia de la sesión en el otro almacenamiento.
    const target = activeStorage()
    const other = target === localStorage ? sessionStorage : localStorage
    other.removeItem(key)
    target.setItem(key, value)
  },
  removeItem: (key) => {
    localStorage.removeItem(key)
    sessionStorage.removeItem(key)
  },
}

export const supabase = createClient<Database>(supabaseUrl, supabaseKey, {
  auth: {
    storage: sessionStorageAdapter,
    persistSession: true,
    autoRefreshToken: true,
  },
})
