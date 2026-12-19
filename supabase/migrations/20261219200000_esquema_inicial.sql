-- Esquema inicial: pacientes, embarazos, citas, exámenes y recordatorios.
-- Acceso: solo personal autenticado con app_metadata.role = 'admin' (RLS). Sin acceso anónimo.

-- ─── Extensiones ────────────────────────────────────────────────────────────
create extension if not exists pg_trgm with schema extensions;
create extension if not exists unaccent with schema extensions;

-- unaccent() no es IMMUTABLE; este envoltorio sí, para poder usarlo en columnas generadas e índices.
create or replace function public.f_unaccent(texto text)
returns text
language sql
immutable
parallel safe
strict
set search_path = ''
as $$
  select extensions.unaccent('extensions.unaccent'::regdictionary, texto)
$$;

-- ─── Autorización ───────────────────────────────────────────────────────────
-- true si la persona autenticada es personal del consultorio.
-- El rol vive en app_metadata, que el usuario no puede modificar.
create or replace function public.es_personal()
returns boolean
language sql
stable
set search_path = ''
as $$
  select coalesce((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false)
$$;

-- Fecha de hoy en Lima (el consultorio trabaja en hora de Perú).
create or replace function public.hoy_lima()
returns date
language sql
stable
set search_path = ''
as $$
  select (now() at time zone 'America/Lima')::date
$$;

create or replace function public.tocar_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ─── Tipos ──────────────────────────────────────────────────────────────────
create type public.estado_cita as enum ('pendiente', 'en_espera', 'en_consulta', 'atendida', 'cancelada');
create type public.estado_embarazo as enum ('en_curso', 'posparto', 'cerrado');
create type public.estado_examen as enum ('pendiente', 'recibido');

-- ─── Tablas ─────────────────────────────────────────────────────────────────
create table public.pacientes (
  id uuid primary key default gen_random_uuid(),
  nombres text not null check (length(trim(nombres)) > 0),
  apellidos text not null check (length(trim(apellidos)) > 0),
  dni char(8) not null unique check (dni ~ '^\d{8}$'),
  fecha_nacimiento date,
  telefono text,
  -- Texto normalizado (minúsculas, sin tildes) para buscar por nombre.
  busqueda text generated always as (lower(public.f_unaccent(nombres || ' ' || apellidos))) stored,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
comment on table public.pacientes is 'Pacientes del consultorio.';

create index pacientes_busqueda_trgm on public.pacientes using gin (busqueda extensions.gin_trgm_ops);

create table public.embarazos (
  id uuid primary key default gen_random_uuid(),
  paciente_id uuid not null references public.pacientes (id) on delete cascade,
  fur date not null,
  fpp_ecografica date,
  estado public.estado_embarazo not null default 'en_curso',
  fecha_parto date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint fecha_parto_si_posparto check (estado <> 'posparto' or fecha_parto is not null)
);
comment on column public.embarazos.fur is 'Fecha de última regla.';
comment on column public.embarazos.fpp_ecografica is 'FPP corregida por ecografía; si es nula se usa FUR + 280 días.';

create index embarazos_paciente_idx on public.embarazos (paciente_id);
create unique index embarazos_uno_en_curso on public.embarazos (paciente_id) where estado = 'en_curso';

create table public.citas (
  id uuid primary key default gen_random_uuid(),
  paciente_id uuid not null references public.pacientes (id) on delete cascade,
  embarazo_id uuid references public.embarazos (id) on delete set null,
  inicio timestamptz not null,
  motivo text not null,
  estado public.estado_cita not null default 'pendiente',
  notas text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index citas_inicio_idx on public.citas (inicio);
create index citas_paciente_idx on public.citas (paciente_id);
create index citas_embarazo_idx on public.citas (embarazo_id);

create table public.examenes (
  id uuid primary key default gen_random_uuid(),
  paciente_id uuid not null references public.pacientes (id) on delete cascade,
  embarazo_id uuid references public.embarazos (id) on delete set null,
  nombre text not null,
  solicitado_el date not null default public.hoy_lima(),
  estado public.estado_examen not null default 'pendiente',
  resultado text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index examenes_paciente_idx on public.examenes (paciente_id);
create index examenes_embarazo_idx on public.examenes (embarazo_id);
create index examenes_pendientes_idx on public.examenes (solicitado_el) where estado = 'pendiente';

create table public.recordatorios (
  id uuid primary key default gen_random_uuid(),
  paciente_id uuid not null references public.pacientes (id) on delete cascade,
  texto text not null,
  para_fecha date not null default public.hoy_lima(),
  resuelto boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index recordatorios_paciente_idx on public.recordatorios (paciente_id);
create index recordatorios_abiertos_idx on public.recordatorios (para_fecha) where not resuelto;

-- updated_at automático
create trigger pacientes_updated_at before update on public.pacientes
  for each row execute function public.tocar_updated_at();
create trigger embarazos_updated_at before update on public.embarazos
  for each row execute function public.tocar_updated_at();
create trigger citas_updated_at before update on public.citas
  for each row execute function public.tocar_updated_at();
create trigger examenes_updated_at before update on public.examenes
  for each row execute function public.tocar_updated_at();
create trigger recordatorios_updated_at before update on public.recordatorios
  for each row execute function public.tocar_updated_at();

-- ─── Seguridad (RLS) ────────────────────────────────────────────────────────
alter table public.pacientes enable row level security;
alter table public.embarazos enable row level security;
alter table public.citas enable row level security;
alter table public.examenes enable row level security;
alter table public.recordatorios enable row level security;

create policy "personal gestiona pacientes" on public.pacientes
  for all to authenticated using ((select public.es_personal())) with check ((select public.es_personal()));
create policy "personal gestiona embarazos" on public.embarazos
  for all to authenticated using ((select public.es_personal())) with check ((select public.es_personal()));
create policy "personal gestiona citas" on public.citas
  for all to authenticated using ((select public.es_personal())) with check ((select public.es_personal()));
create policy "personal gestiona examenes" on public.examenes
  for all to authenticated using ((select public.es_personal())) with check ((select public.es_personal()));
create policy "personal gestiona recordatorios" on public.recordatorios
  for all to authenticated using ((select public.es_personal())) with check ((select public.es_personal()));

-- Defensa adicional: el rol anónimo no tiene ningún privilegio sobre estos datos.
revoke all on public.pacientes, public.embarazos, public.citas, public.examenes, public.recordatorios from anon;

-- ─── Vistas (respetan RLS de quien consulta) ────────────────────────────────
create view public.v_gestantes
with (security_invoker = true) as
select
  e.id as embarazo_id,
  p.id as paciente_id,
  p.nombres,
  p.apellidos,
  e.fur,
  coalesce(e.fpp_ecografica, e.fur + 280) as fpp,
  (public.hoy_lima() - e.fur) as dias_gestacion
from public.embarazos e
join public.pacientes p on p.id = e.paciente_id
where e.estado = 'en_curso';
comment on view public.v_gestantes is 'Embarazos en curso con FPP y días de gestación a hoy (hora de Lima).';

create view public.v_agenda
with (security_invoker = true) as
select
  c.id,
  c.inicio,
  c.motivo,
  c.estado,
  c.notas,
  c.paciente_id,
  p.nombres,
  p.apellidos,
  c.embarazo_id,
  e.fur,
  e.estado as estado_embarazo
from public.citas c
join public.pacientes p on p.id = c.paciente_id
left join public.embarazos e on e.id = c.embarazo_id;
comment on view public.v_agenda is 'Citas con datos de la paciente y del embarazo asociado.';

revoke all on public.v_gestantes, public.v_agenda from anon;
