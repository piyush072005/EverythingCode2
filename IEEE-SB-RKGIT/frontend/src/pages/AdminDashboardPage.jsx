import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Shell } from '../components/Shell.jsx'
import { supabase } from '../lib/supabaseClient.js'

function toInputValue(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  const pad = (n) => String(n).padStart(2, '0')
  const yyyy = d.getFullYear()
  const mm = pad(d.getMonth() + 1)
  const dd = pad(d.getDate())
  const hh = pad(d.getHours())
  const mi = pad(d.getMinutes())
  return `${yyyy}-${mm}-${dd}T${hh}:${mi}`
}

function fromInputValue(v) {
  if (!v) return null
  const d = new Date(v)
  return Number.isNaN(d.getTime()) ? null : d.toISOString()
}

export function AdminDashboardPage() {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  const [draft, setDraft] = useState({
    id: null,
    title: '',
    description: '',
    location: '',
    starts_at: '',
    published: true,
  })

  const motionCard = useMemo(
    () => ({
      initial: { opacity: 0, y: 14 },
      animate: { opacity: 1, y: 0 },
      transition: { duration: 0.5, ease: 'easeOut' },
    }),
    [],
  )

  async function load() {
    setLoading(true)
    setError(null)
    const { data, error: e } = await supabase
      .from('events')
      .select('id, title, description, location, starts_at, published, created_at')
      .order('starts_at', { ascending: true })
    if (e) setError(e.message)
    setEvents(data ?? [])
    setLoading(false)
  }

  useEffect(() => {
    load()
  }, [])

  function startNew() {
    setDraft({
      id: null,
      title: '',
      description: '',
      location: '',
      starts_at: '',
      published: true,
    })
  }

  function startEdit(e) {
    setDraft({
      id: e.id,
      title: e.title ?? '',
      description: e.description ?? '',
      location: e.location ?? '',
      starts_at: toInputValue(e.starts_at),
      published: Boolean(e.published),
    })
  }

  async function save(e) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      const payload = {
        title: draft.title || null,
        description: draft.description || null,
        location: draft.location || null,
        starts_at: fromInputValue(draft.starts_at),
        published: Boolean(draft.published),
      }

      if (!payload.title || !payload.starts_at) {
        throw new Error('Title and start date/time are required.')
      }

      const res = draft.id
        ? await supabase.from('events').update(payload).eq('id', draft.id)
        : await supabase.from('events').insert(payload)

      if (res.error) throw res.error
      await load()
      startNew()
    } catch (err) {
      setError(err?.message ?? 'Failed to save event')
    } finally {
      setBusy(false)
    }
  }

  async function remove(id) {
    setBusy(true)
    setError(null)
    try {
      const { error: delError } = await supabase.from('events').delete().eq('id', id)
      if (delError) throw delError
      await load()
      if (draft.id === id) startNew()
    } catch (err) {
      setError(err?.message ?? 'Failed to delete event')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Shell>
      <div className="container-page py-10">
        <motion.div {...motionCard} className="grid gap-6 lg:grid-cols-3">
          <div className="card p-7 lg:col-span-1">
            <div className="flex items-center justify-between">
              <h1 className="text-xl font-bold text-slate-900 dark:text-white">
                Admin dashboard
              </h1>
              <button className="btn-ghost" type="button" onClick={startNew}>
                New
              </button>
            </div>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              Board members can add/edit event details. Access is restricted via
              Supabase Auth admin role.
            </p>

            <form onSubmit={save} className="mt-6 space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Title
                </label>
                <input
                  className="input mt-2"
                  value={draft.title}
                  onChange={(ev) => setDraft((d) => ({ ...d, title: ev.target.value }))}
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Starts at
                </label>
                <input
                  className="input mt-2"
                  type="datetime-local"
                  value={draft.starts_at}
                  onChange={(ev) =>
                    setDraft((d) => ({ ...d, starts_at: ev.target.value }))
                  }
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Location
                </label>
                <input
                  className="input mt-2"
                  value={draft.location}
                  onChange={(ev) =>
                    setDraft((d) => ({ ...d, location: ev.target.value }))
                  }
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Description
                </label>
                <textarea
                  className="input mt-2 min-h-24"
                  value={draft.description}
                  onChange={(ev) =>
                    setDraft((d) => ({ ...d, description: ev.target.value }))
                  }
                />
              </div>

              <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
                <input
                  type="checkbox"
                  checked={draft.published}
                  onChange={(ev) =>
                    setDraft((d) => ({ ...d, published: ev.target.checked }))
                  }
                />
                Published (visible on landing page)
              </label>

              {error ? (
                <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200">
                  {error}
                </div>
              ) : null}

              <button className="btn-primary w-full" disabled={busy}>
                {busy ? 'Saving…' : draft.id ? 'Update event' : 'Create event'}
              </button>
            </form>
          </div>

          <div className="card p-7 lg:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                Events
              </h2>
              <button className="btn-ghost" type="button" onClick={load}>
                Refresh
              </button>
            </div>

            {loading ? (
              <div className="mt-4 text-sm text-slate-600 dark:text-slate-300">
                Loading…
              </div>
            ) : events.length === 0 ? (
              <div className="mt-4 text-sm text-slate-600 dark:text-slate-300">
                No events yet.
              </div>
            ) : (
              <div className="mt-5 space-y-3">
                {events.map((e) => (
                  <div
                    key={e.id}
                    className="rounded-2xl border border-slate-200 bg-white/60 p-5 dark:border-slate-800 dark:bg-slate-950/40"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <div className="text-base font-semibold text-slate-900 dark:text-white">
                            {e.title}
                          </div>
                          <span
                            className={[
                              'rounded-full px-2 py-0.5 text-xs font-semibold',
                              e.published
                                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200'
                                : 'bg-slate-200 text-slate-700 dark:bg-slate-900/60 dark:text-slate-200',
                            ].join(' ')}
                          >
                            {e.published ? 'Published' : 'Draft'}
                          </span>
                        </div>
                        <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          {e.starts_at ? new Date(e.starts_at).toLocaleString() : '—'}
                          {e.location ? ` • ${e.location}` : ''}
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <button className="btn-ghost" type="button" onClick={() => startEdit(e)}>
                          Edit
                        </button>
                        <button
                          className="btn-ghost"
                          type="button"
                          disabled={busy}
                          onClick={() => remove(e.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </div>

                    {e.description ? (
                      <div className="mt-3 text-sm text-slate-600 dark:text-slate-300">
                        {e.description}
                      </div>
                    ) : null}
                  </div>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </Shell>
  )
}

