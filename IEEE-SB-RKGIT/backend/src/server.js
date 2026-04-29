import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { createClient } from '@supabase/supabase-js'

const PORT = process.env.PORT ? Number(process.env.PORT) : 5173

const SUPABASE_URL = process.env.SUPABASE_URL
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY

const supabaseAdmin =
  SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY
    ? createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
        auth: { persistSession: false },
      })
    : null

const app = express()
app.use(cors({ origin: true, credentials: true }))
app.use(express.json({ limit: '1mb' }))

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'ieee-sb-rkgit-backend',
    hasSupabaseAdmin: Boolean(supabaseAdmin),
  })
})

async function requireUser(req, res, next) {
  if (!supabaseAdmin) {
    return res.status(500).json({
      error:
        'Server missing SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY configuration.',
    })
  }

  const header = req.headers.authorization || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : null
  if (!token) return res.status(401).json({ error: 'Missing Bearer token' })

  const { data, error } = await supabaseAdmin.auth.getUser(token)
  if (error || !data?.user) return res.status(401).json({ error: 'Invalid token' })

  req.user = data.user
  next()
}

function requireAdmin(req, res, next) {
  const role = req.user?.app_metadata?.role
  if (role !== 'admin') return res.status(403).json({ error: 'Admin only' })
  next()
}

// Example: server-side admin-only logic hook.
app.post('/api/admin/ping', requireUser, requireAdmin, (_req, res) => {
  res.json({ ok: true })
})

app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`API listening on http://localhost:${PORT}`)
})

app.get('/about', (_req, res) => {
  res.status(200).json({
    name: 'IEEE SB RKGIT',
    description: 'IEEE SB RKGIT is a student branch of the IEEE that focuses on the development of students in the field of technology. It is a student branch of the IEEE that focuses on the development of students in the field of technology.',
    location: 'RKGIT, Ghaziabad',
    year: 2026,
    members: 100,
    events: 10,
    projects: 10,
    achievements: 10,
    sponsors: 10,
    contact: 'ieee@rkgit.edu.in',
    website: 'https://www.ieee-rkgit.org',
    email: 'ieee@rkgit.edu.in',
    phone: '+91 9876543210',
    address: 'RKGIT, Ghaziabad',
    city: 'Ghaziabad',
    state: 'Uttar Pradesh',
    country: 'India',
    zip: '201001',
  })
})