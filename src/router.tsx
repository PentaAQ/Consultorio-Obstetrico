import { createBrowserRouter, Navigate } from 'react-router'
import { RedirectIfAuthenticated, RequireAuth } from './auth/RouteGuards'
import { AdminHome } from './pages/AdminHome'
import { AdminLayout } from './pages/AdminLayout'
import { LoginPage } from './pages/LoginPage'

export const router = createBrowserRouter([
  {
    element: <RedirectIfAuthenticated />,
    children: [{ path: '/login', element: <LoginPage /> }],
  },
  {
    element: <RequireAuth />,
    children: [
      {
        path: '/admin',
        element: <AdminLayout />,
        children: [{ index: true, element: <AdminHome /> }],
      },
    ],
  },
  { path: '*', element: <Navigate to="/admin" replace /> },
])
