import { createBrowserRouter, Navigate } from 'react-router'
import { RedirectIfAuthenticated, RequireAuth, SessionLoading } from './auth/RouteGuards'

export const HOME_PATH = '/agenda'

/* Cada página se descarga solo cuando se visita (code splitting por ruta). */
const proximamente = (title: string, description: string) => async () => {
  const { ProximamentePage } = await import('./pages/ProximamentePage')
  return { element: <ProximamentePage title={title} description={description} /> }
}

export const router = createBrowserRouter([
  {
    // Se muestra mientras se descarga el código de la primera página.
    HydrateFallback: SessionLoading,
    children: [
      {
        element: <RedirectIfAuthenticated />,
        children: [
          {
            path: '/login',
            lazy: async () => ({ Component: (await import('./pages/LoginPage')).LoginPage }),
          },
        ],
      },
      {
        element: <RequireAuth />,
        children: [
          {
            lazy: async () => ({ Component: (await import('./layouts/AppShell')).AppShell }),
            children: [
              {
                path: '/agenda',
                lazy: async () => ({ Component: (await import('./pages/AgendaHoyPage')).AgendaHoyPage }),
              },
              {
                path: '/pacientes',
                lazy: proximamente(
                  'Pacientes',
                  'Aquí podrás registrar pacientes, ver su lista completa y abrir su historia clínica.',
                ),
              },
              {
                path: '/pacientes/:id',
                lazy: async () => ({ Component: (await import('./pages/ProximamentePage')).PacienteProximamentePage }),
              },
              {
                path: '/recetas',
                lazy: proximamente('Recetas', 'Aquí podrás emitir, imprimir y consultar las recetas de tus pacientes.'),
              },
              {
                path: '/calendario',
                lazy: proximamente('Calendario', 'Aquí verás tus citas por semana y por mes, y podrás reprogramarlas.'),
              },
              {
                path: '/citas/nueva',
                lazy: proximamente(
                  'Nueva cita',
                  'Aquí podrás agendar una cita eligiendo a la paciente, la fecha y el motivo.',
                ),
              },
            ],
          },
        ],
      },
      { path: '/', element: <Navigate to={HOME_PATH} replace /> },
      { path: '/admin', element: <Navigate to={HOME_PATH} replace /> },
      { path: '*', element: <Navigate to={HOME_PATH} replace /> },
    ],
  },
])
