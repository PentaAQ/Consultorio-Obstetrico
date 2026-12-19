import { useState } from 'react'
import { Outlet, useNavigate } from 'react-router'
import { useAuth } from '../auth/auth-context'
import { BrandMark } from '../components/BrandMark'
import { LogOutIcon } from '../components/icons'
import { Button } from '../components/ui/Button'
import { supabase } from '../lib/supabase'

function initialsFrom(email: string) {
  const name = email.split('@')[0] ?? ''
  return name.slice(0, 2).toUpperCase() || 'CO'
}

export function AdminLayout() {
  const { session } = useAuth()
  const navigate = useNavigate()
  const [signingOut, setSigningOut] = useState(false)
  const email = session?.user.email ?? ''

  async function handleSignOut() {
    setSigningOut(true)
    await supabase.auth.signOut()
    navigate('/login', { replace: true })
  }

  return (
    <div className="min-h-dvh bg-canvas">
      <header className="sticky top-0 z-10 border-b border-outline bg-surface">
        <nav
          aria-label="Principal"
          className="mx-auto flex h-16 max-w-[1244px] items-center justify-between gap-4 px-4 sm:px-8"
        >
          <BrandMark />

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2.5 sm:flex">
              <span
                aria-hidden="true"
                className="grid size-9 place-items-center rounded-full bg-primary-soft text-caption font-semibold text-on-primary-soft"
              >
                {initialsFrom(email)}
              </span>
              <div className="flex flex-col leading-tight">
                <span className="text-caption font-semibold text-on-surface">Obstetra</span>
                <span className="text-caption text-on-surface-muted">{email}</span>
              </div>
            </div>
            <span aria-hidden="true" className="hidden h-6 w-px bg-outline sm:block" />
            <Button
              variant="secondary"
              onClick={handleSignOut}
              loading={signingOut}
              icon={<LogOutIcon className="size-4.5" />}
            >
              <span className="hidden sm:inline">Cerrar sesión</span>
              <span className="sr-only sm:hidden">Cerrar sesión</span>
            </Button>
          </div>
        </nav>
      </header>

      <main className="mx-auto max-w-[1244px] px-4 py-8 sm:px-8">
        <Outlet />
      </main>
    </div>
  )
}
