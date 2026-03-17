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

