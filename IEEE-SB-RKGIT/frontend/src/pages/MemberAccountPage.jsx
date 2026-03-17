import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Shell } from '../components/Shell.jsx'
import { useAuth } from '../state/AuthProvider.jsx'
import { supabase } from '../lib/supabaseClient.js'

function formatDateTime(iso) {
  try {
    return new Date(iso).toLocaleString()
  } catch {
    return iso
  }
}

export function MemberAccountPage() {
  const { user, profile } = useAuth()
  const [upcoming, setUpcoming] = useState([])
  const [registered, setRegistered] = useState([])
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState(null)
  const [error, setError] = useState(null)

  const motionCard = useMemo(
    () => ({
      initial: { opacity: 0, y: 14 },
      animate: { opacity: 1, y: 0 },
      transition: { duration: 0.5, ease: 'easeOut' },
    }),
    [],
  )

  async function load() {
    if (!user?.id) return
    setLoading(true)
    setError(null)
    const now = new Date().toISOString()

    const [eventsRes, regsRes] = await Promise.all([
      supabase
        .from('events')
        .select('id, title, description, location, starts_at')
        .eq('published', true)
        .gte('starts_at', now)
        .order('starts_at', { ascending: true })
        .limit(12),
      supabase
        .from('event_registrations')
        .select('event_id, events(id, title, location, starts_at)')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false }),
    ])

    if (eventsRes.error) {
      setError(eventsRes.error.message)
      setUpcoming([])
    } else {
      setUpcoming(eventsRes.data ?? [])
    }

    if (regsRes.error) {
      setError(regsRes.error.message)
      setRegistered([])
    } else {
      const items = (regsRes.data ?? [])
        .map((r) => r.events)
        .filter(Boolean)
      setRegistered(items)
    }

    setLoading(false)
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id])

  const registeredIds = new Set(registered.map((e) => e.id))

  async function toggleRegistration(eventId) {
    if (!user?.id) return
    setBusyId(eventId)
    setError(null)
    try {
      if (registeredIds.has(eventId)) {
        const { error: delError } = await supabase
          .from('event_registrations')
          .delete()
          .eq('user_id', user.id)
          .eq('event_id', eventId)
        if (delError) throw delError
      } else {
        const { error: insError } = await supabase
          .from('event_registrations')
          .insert({ user_id: user.id, event_id: eventId })
        if (insError) throw insError
      }
      await load()
    } catch (err) {
      setError(err?.message ?? 'Registration failed')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <Shell>
      <div className="container-page py-10">
        <motion.div {...motionCard} className="grid gap-6 lg:grid-cols-3">
          <div className="card p-7 lg:col-span-1">
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">
              Member account
            </h1>
            <div className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              {profile?.full_name ? (
                <span className="font-semibold">{profile.full_name}</span>
              ) : (
                <span className="font-semibold">{user?.email}</span>
              )}
            </div>

            <div className="mt-6 rounded-xl border border-slate-200 bg-white/60 p-4 text-sm dark:border-slate-800 dark:bg-slate-950/40">
              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Membership
              </div>
              <div className="mt-1 font-semibold text-slate-900 dark:text-white">
                {profile?.membership_id ? 'Active' : 'Needs Membership ID'}
              </div>
              <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                Membership ID:{' '}
                <span className="font-semibold">
                  {profile?.membership_id ?? '—'}
                </span>
              </div>
            </div>

            <div className="mt-6">
              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Registered events
              </div>
              {registered.length === 0 ? (
                <div className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                  None yet.
                </div>
              ) : (
                <div className="mt-3 space-y-2">
                  {registered.slice(0, 6).map((e) => (
                    <div
                      key={e.id}
                      className="rounded-xl border border-slate-200 bg-white/60 p-3 text-sm dark:border-slate-800 dark:bg-slate-950/40"
                    >
                      <div className="font-semibold text-slate-900 dark:text-white">
                        {e.title}
                      </div>
                      <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        {formatDateTime(e.starts_at)}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="card p-7 lg:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                Upcoming events
              </h2>
              <button className="btn-ghost" type="button" onClick={load}>
                Refresh
              </button>
            </div>

            {error ? (
              <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200">
                {error}
              </div>
            ) : null}

            {loading ? (
              <div className="mt-4 text-sm text-slate-600 dark:text-slate-300">
                Loading…
              </div>
            ) : upcoming.length === 0 ? (
              <div className="mt-4 text-sm text-slate-600 dark:text-slate-300">
                No upcoming events yet.
              </div>
            ) : (
              <div className="mt-5 space-y-3">
                {upcoming.map((e) => {
                  const isReg = registeredIds.has(e.id)
                  return (
                    <div
                      key={e.id}
                      className="rounded-2xl border border-slate-200 bg-white/60 p-5 dark:border-slate-800 dark:bg-slate-950/40"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="text-base font-semibold text-slate-900 dark:text-white">
                            {e.title}
                          </div>
                          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                            {formatDateTime(e.starts_at)}
                            {e.location ? ` • ${e.location}` : ''}
                          </div>
                        </div>

                        <button
                          className={isReg ? 'btn-ghost' : 'btn-primary'}
                          type="button"
                          disabled={busyId === e.id}
                          onClick={() => toggleRegistration(e.id)}
                        >
                          {busyId === e.id
                            ? 'Please wait…'
                            : isReg
                              ? 'Unregister'
                              : 'Register'}
                        </button>
                      </div>
                      {e.description ? (
                        <div className="mt-3 text-sm text-slate-600 dark:text-slate-300">
                          {e.description}
                        </div>
                      ) : null}
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </Shell>
  )
}

