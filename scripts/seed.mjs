// Datos de ejemplo para desarrollo. Uso: pnpm seed   (lee .env; necesita SUPABASE_SECRET_KEY)
//
// - Las fechas son relativas a HOY en Lima, así la agenda siempre tiene citas del día.
// - Idempotente: todas las pacientes de ejemplo usan DNIs reservados 9999xxxx; se borran
//   (en cascada con sus embarazos, citas, exámenes y recordatorios) y se vuelven a crear.
//   No toca ningún otro dato.
import { createClient } from '@supabase/supabase-js'

const url = process.env.VITE_SUPABASE_URL
const secretKey = process.env.SUPABASE_SECRET_KEY
if (!url || !secretKey) {
  console.error('Falta VITE_SUPABASE_URL o SUPABASE_SECRET_KEY en .env')
  process.exit(1)
}

const db = createClient(url, secretKey, { auth: { autoRefreshToken: false, persistSession: false } })

const DAY = 86_400_000
const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Lima' }).format(new Date())
const addDays = (iso, n) => new Date(Date.parse(`${iso}T00:00:00Z`) + n * DAY).toISOString().slice(0, 10)
/** FUR para que hoy la paciente tenga semanas+días de gestación. */
const furFor = (semanas, dias) => addDays(today, -(semanas * 7 + dias))
const at = (hhmm) => `${today}T${hhmm}:00-05:00`

// [nombres, apellidos, gestación hoy | 'posparto' | null, opciones]
const pacientes = [
  ['Lucía', 'Fernández Ríos', [12, 1]],
  ['María', 'Quispe Mamani', [32, 4]],
  ['Rosa', 'Huamán Torres', [38, 2]],
  ['Camila', 'Torres Gutiérrez', [20, 0]],
  ['Ana', 'Paredes Salinas', 'posparto'],
  ['Karen', 'Salazar Ponce', [8, 3]],
  ['Sofía', 'Mendoza Arce', [37, 1]],
  ['Valeria', 'Ccori Apaza', [26, 5]],
  ['Daniela', 'Rojas Villanueva', [30, 1]],
  ['Patricia', 'Mamani Condori', [15, 2]],
  ['Gabriela', 'Chávez Lozano', [37, 4], { fppEcoOffset: 19 }],
  ['Milagros', 'Vargas Pinto', [22, 6]],
]

const citasHoy = [
  ['Lucía', '08:30', 'Primer control prenatal', 'atendida'],
  ['María', '09:00', 'Control prenatal', 'en_consulta'],
  ['Rosa', '09:45', 'Control y monitoreo fetal', 'en_espera'],
  ['Camila', '10:30', 'Ecografía morfológica', 'pendiente'],
  ['Ana', '11:15', 'Control a los 10 días', 'pendiente'],
  ['Karen', '12:00', 'Primera consulta', 'pendiente'],
]

const examenes = [
  ['Camila', 'Urocultivo', -14],
  ['Daniela', 'Hemograma completo', -6],
  ['Patricia', 'Glucosa en ayunas', -3],
]

const recordatorios = [['Ana', 'Revisar lactancia materna y método de planificación familiar.']]

async function must(promise, what) {
  const { data, error } = await promise
  if (error) {
    console.error(`Error al ${what}: ${error.message}`)
    process.exit(1)
  }
  return data
}

// 1. Limpiar los datos de ejemplo anteriores (cascada).
await must(db.from('pacientes').delete().like('dni', '9999%'), 'borrar datos de ejemplo')

// 2. Pacientes
const insertedPacientes = await must(
  db
    .from('pacientes')
    .insert(
      pacientes.map(([nombres, apellidos], i) => ({
        nombres,
        apellidos,
        dni: `9999${String(i + 1).padStart(4, '0')}`,
        fecha_nacimiento: addDays(today, -(22 + (i % 14)) * 365),
        telefono: `9${String(87_000_000 + i * 1_234_567).slice(0, 8)}`,
      })),
    )
    .select('id, nombres'),
  'crear pacientes',
)
const pacienteId = Object.fromEntries(insertedPacientes.map((p) => [p.nombres, p.id]))

// 3. Embarazos
const embarazoRows = pacientes.map(([nombres, , gest, opts = {}]) => {
  if (gest === 'posparto') {
    return {
      paciente_id: pacienteId[nombres],
      fur: addDays(today, -(39 * 7 + 4) - 10), // parto hace 10 días, a las 39+4
      estado: 'posparto',
      fecha_parto: addDays(today, -10),
    }
  }
  const fur = furFor(gest[0], gest[1])
  return {
    paciente_id: pacienteId[nombres],
    fur,
    estado: 'en_curso',
    fpp_ecografica: opts.fppEcoOffset ? addDays(today, opts.fppEcoOffset) : null,
  }
})
const insertedEmbarazos = await must(
  db.from('embarazos').insert(embarazoRows).select('id, paciente_id'),
  'crear embarazos',
)
const embarazoDe = Object.fromEntries(insertedEmbarazos.map((e) => [e.paciente_id, e.id]))

// 4. Citas de hoy + algunas de otros días (para que el calendario futuro tenga contexto)
const citaRows = [
  ...citasHoy.map(([nombre, hora, motivo, estado]) => ({
    paciente_id: pacienteId[nombre],
    embarazo_id: embarazoDe[pacienteId[nombre]],
    inicio: at(hora),
    motivo,
    estado,
  })),
  {
    paciente_id: pacienteId['Sofía'],
    embarazo_id: embarazoDe[pacienteId['Sofía']],
    inicio: `${addDays(today, 1)}T09:00:00-05:00`,
    motivo: 'Control prenatal',
    estado: 'pendiente',
  },
  {
    paciente_id: pacienteId['Valeria'],
    embarazo_id: embarazoDe[pacienteId['Valeria']],
    inicio: `${addDays(today, -7)}T10:00:00-05:00`,
    motivo: 'Control prenatal',
    estado: 'atendida',
  },
]
await must(db.from('citas').insert(citaRows), 'crear citas')

// 5. Exámenes pendientes
await must(
  db.from('examenes').insert(
    examenes.map(([nombre, examen, offset]) => ({
      paciente_id: pacienteId[nombre],
      embarazo_id: embarazoDe[pacienteId[nombre]],
      nombre: examen,
      solicitado_el: addDays(today, offset),
      estado: 'pendiente',
    })),
  ),
  'crear exámenes',
)

// 6. Recordatorios para hoy
await must(
  db.from('recordatorios').insert(
    recordatorios.map(([nombre, texto]) => ({ paciente_id: pacienteId[nombre], texto, para_fecha: today })),
  ),
  'crear recordatorios',
)

console.log(
  `Datos de ejemplo listos para ${today}: ${insertedPacientes.length} pacientes, ` +
    `${citaRows.length} citas (${citasHoy.length} hoy), ${examenes.length} exámenes pendientes, ` +
    `${recordatorios.length} recordatorio.`,
)
