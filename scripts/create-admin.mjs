// Crea el usuario administrador en Supabase Auth.
// Uso: pnpm create-admin   (lee .env; necesita SUPABASE_SECRET_KEY)
import { createClient } from '@supabase/supabase-js'

const url = process.env.VITE_SUPABASE_URL
const secretKey = process.env.SUPABASE_SECRET_KEY
const email = process.env.ADMIN_EMAIL ?? 'admin@admin.com'
const password = process.env.ADMIN_PASSWORD ?? 'admin123'

if (!url || !secretKey) {
  console.error('Falta VITE_SUPABASE_URL o SUPABASE_SECRET_KEY en .env')
  process.exit(1)
}

const supabase = createClient(url, secretKey, {
  auth: { autoRefreshToken: false, persistSession: false },
})

const { data, error } = await supabase.auth.admin.createUser({
  email,
  password,
  email_confirm: true,
  app_metadata: { role: 'admin' },
  user_metadata: { display_name: 'Administrador' },
})

if (error) {
  if (error.code === 'email_exists' || error.status === 422) {
    console.log(`El usuario ${email} ya existe. No se hizo ningún cambio.`)
    process.exit(0)
  }
  console.error(`No se pudo crear el usuario: ${error.code ?? ''} ${error.message}`)
  process.exit(1)
}

console.log(`Usuario administrador creado: ${data.user.email} (id ${data.user.id})`)
