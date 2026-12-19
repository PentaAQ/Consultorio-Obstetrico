import { Outlet } from 'react-router'
import { MobileHeader, Sidebar } from '../components/Sidebar'

export function AppShell() {
  return (
    <div className="flex min-h-dvh bg-canvas">
      {/* Primer elemento al pulsar Tab: evita recorrer el menú en cada página. */}
      <a
        href="#contenido"
        className="sr-only z-50 rounded-md bg-primary px-4 py-3 text-body font-semibold text-on-primary focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Saltar al contenido principal
      </a>
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <MobileHeader />
        <main id="contenido" tabIndex={-1} className="flex-1 px-4 py-6 outline-none sm:px-6 lg:p-8">
          <div className="mx-auto max-w-[1180px]">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
