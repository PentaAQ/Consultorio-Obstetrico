# Consultorio obstétrico

Historia clínica y agenda para una obstetra en consulta privada (Perú).
React 19 + TypeScript 7 + Vite 8 + Tailwind CSS 4, con Supabase (Auth + Postgres con RLS).

## Requisitos

- Node 26 LTS (`nvm use`, ver `.nvmrc`) y pnpm 12
- Supabase CLI ≥ 3.7 (`brew install supabase/tap/supabase`)

## Configuración

1. Copia `.env.example` a `.env` y completa:
   - `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY`: los usa el navegador (son públicas).
   - `SUPABASE_SECRET_KEY`: **solo** para los scripts locales. Nunca le pongas el prefijo `VITE_`.
2. `pnpm install`
3. Base de datos (una vez): `supabase login` y `supabase link --project-ref <ref>`.

## Comandos

| Comando | Qué hace |
|---|---|
| `pnpm dev` | Servidor de desarrollo en http://localhost:5173 |
| `pnpm build` | Compila para producción (`dist/`) |
| `pnpm test` | Pruebas (cálculos obstétricos y fechas) |
| `pnpm lint` | Linter (oxlint) |
| `pnpm db:push` | Aplica las migraciones de `supabase/migrations` al proyecto vinculado |
| `pnpm db:types` | Regenera `src/lib/database.types.ts` desde la base de datos |
| `pnpm create-admin` | Crea el usuario administrador (idempotente) |
| `pnpm seed` | Carga datos de ejemplo con fechas relativas a hoy (DNIs `9999xxxx`; idempotente) |

## Estructura

```
src/
  auth/          sesión de Supabase y guardias de ruta
  components/    barra lateral, buscador, edad gestacional, componentes de UI
  features/      consultas a Supabase por módulo (React Query)
  layouts/       AppShell (barra lateral + contenido)
  lib/           cliente Supabase, tipos generados, fechas (hora de Lima), cálculos obstétricos
  pages/         Login, Agenda de hoy, páginas "Próximamente"
supabase/migrations/   esquema versionado (tablas, RLS, vistas)
scripts/               create-admin y seed (usan la clave secreta)
docs/                  sistema de diseño y créditos
```

## Seguridad

- Todas las tablas tienen RLS: solo usuarios con `app_metadata.role = 'admin'` pueden leer o escribir.
  El rol anónimo no tiene ningún privilegio.
- Las fechas clínicas se calculan en hora de Lima (UTC−5): FPP = FUR + 280 días, salvo FPP ecográfica.
