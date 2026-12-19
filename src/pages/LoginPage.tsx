import { AuthError } from '@supabase/supabase-js'
import { useState, type FormEvent } from 'react'
import { useLocation, useNavigate } from 'react-router'
import loginHero from '../assets/login-hero.jpg'
import { BrandMark } from '../components/BrandMark'
import { AlertIcon, EyeIcon, EyeOffIcon, InfoIcon, LockIcon, MailIcon } from '../components/icons'
import { Button } from '../components/ui/Button'
import { TextField } from '../components/ui/TextField'
import { setRememberSession, supabase } from '../lib/supabase'

const CURRENT_YEAR = new Date().getFullYear()

function loginErrorMessage(error: AuthError): string {
  if (error.code === 'invalid_credentials') return 'El correo o la contraseña no son correctos. Revísalos e inténtalo otra vez.'
  if (error.code === 'email_not_confirmed') return 'Este correo aún no está confirmado.'
  if (error.code === 'over_request_rate_limit' || error.status === 429)
    return 'Demasiados intentos seguidos. Espera un momento antes de volver a intentarlo.'
  if (error.status === 0 || error.name === 'AuthRetryableFetchError')
    return 'No pudimos conectar con el servidor. Revisa tu conexión a internet.'
  return 'No se pudo iniciar sesión. Inténtalo nuevamente.'
}

export function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const redirectTo = (location.state as { from?: string } | null)?.from ?? '/agenda'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [remember, setRemember] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showForgotHelp, setShowForgotHelp] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setSubmitting(true)
    setRememberSession(remember)

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    })

    if (signInError) {
      setError(loginErrorMessage(signInError))
      setSubmitting(false)
      return
    }
    navigate(redirectTo, { replace: true })
  }

  return (
    <div className="grid min-h-dvh bg-canvas lg:grid-cols-2">
      {/* Panel de imagen — solo escritorio */}
      <aside className="relative hidden overflow-hidden lg:block">
        <img
          src={loginHero}
          alt="Mujer gestante con las manos sobre el vientre, vestida con una camisa blanca"
          className="absolute inset-0 size-full object-cover object-[50%_75%]"
        />
        {/* Velo cálido: oscurece arriba (logo) y abajo (titular) para asegurar contraste */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(180deg,rgb(35_31_32/0.45)_0%,rgb(35_31_32/0)_26%,rgb(35_31_32/0)_48%,rgb(35_31_32/0.78)_100%)]"
        />
        <div className="relative flex h-full flex-col justify-between p-14">
          <BrandMark tone="light" />
          <div className="max-w-[460px]">
            <p className="font-display text-headline-lg font-semibold text-white">
              Cada historia clínica, cuidada desde el primer control.
            </p>
            <p className="mt-4 max-w-[420px] text-body text-white/85">
              Agenda, controles prenatales, recetas y el historial completo de cada paciente en un solo lugar.
            </p>
          </div>
        </div>
      </aside>

      {/* Panel del formulario */}
      <main className="flex min-h-dvh flex-col px-6 py-8 sm:px-10">
        <BrandMark className="lg:hidden" />

        <div className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-[420px] animate-surface-enter">
            <p className="text-caption font-semibold text-primary-hover">Panel de la obstetra</p>
            <h1 className="mt-2 font-display text-headline-lg font-semibold text-on-surface sm:text-display">
              Iniciar sesión
            </h1>
            <p className="mt-3 text-body text-on-surface-muted">
              Ingresa para ver tu agenda y las historias clínicas de tus pacientes.
            </p>

            <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-5">
              {error && (
                <div
                  role="alert"
                  className="flex gap-3 rounded-md border border-error/25 bg-status-error-bg px-3.5 py-3 text-body text-status-error-text"
                >
                  <AlertIcon className="mt-0.5 size-4.5 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <TextField
                label="Correo electrónico"
                type="email"
                name="email"
                autoComplete="username"
                inputMode="email"
                placeholder="tucorreo@ejemplo.com"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                invalid={!!error}
                icon={<MailIcon className="size-4.5" />}
              />

              <TextField
                label="Contraseña"
                type={showPassword ? 'text' : 'password'}
                name="password"
                autoComplete="current-password"
                placeholder="Tu contraseña"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                invalid={!!error}
                icon={<LockIcon className="size-4.5" />}
                trailing={
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                    aria-pressed={showPassword}
                    className="-mr-2 grid size-9 shrink-0 cursor-pointer place-items-center rounded-sm text-on-surface-muted transition-colors duration-120 hover:bg-primary-soft hover:text-primary-hover"
                  >
                    {showPassword ? <EyeOffIcon className="size-4.5" /> : <EyeIcon className="size-4.5" />}
                  </button>
                }
              />

              <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                <label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-body text-on-surface">
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                    className="size-4.5 cursor-pointer rounded-sm accent-primary"
                  />
                  Mantener sesión iniciada
                </label>
                <button
                  type="button"
                  onClick={() => setShowForgotHelp((v) => !v)}
                  aria-expanded={showForgotHelp}
                  aria-controls="forgot-help"
                  className="min-h-11 cursor-pointer rounded-sm text-body font-semibold text-primary-hover underline-offset-4 hover:underline"
                >
                  ¿Olvidaste tu contraseña?
                </button>
              </div>

              {showForgotHelp && (
                <div
                  id="forgot-help"
                  className="-mt-2 flex animate-surface-enter gap-3 rounded-md bg-primary-soft px-3.5 py-3 text-body text-on-primary-soft"
                >
                  <InfoIcon className="mt-0.5 size-4.5 shrink-0" />
                  <span>Escribe al soporte técnico del consultorio para restablecer tu contraseña.</span>
                </div>
              )}

              <Button type="submit" loading={submitting} className="mt-2 min-h-12 w-full">
                {submitting ? 'Ingresando…' : 'Ingresar'}
              </Button>
            </form>

            <div className="mt-8 flex items-center gap-2.5 border-t border-outline pt-5 text-caption text-on-surface-muted">
              <LockIcon className="size-4 shrink-0" />
              <span>Acceso privado. Los datos de tus pacientes están protegidos.</span>
            </div>
          </div>
        </div>

        <footer className="text-center text-caption text-on-surface-muted">
          © {CURRENT_YEAR} Consultorio obstétrico
        </footer>
      </main>
    </div>
  )
}
