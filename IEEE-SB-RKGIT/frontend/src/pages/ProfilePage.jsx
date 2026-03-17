import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Shell } from '../components/Shell.jsx'
import { useAuth } from '../state/AuthProvider.jsx'
import { supabase } from '../lib/supabaseClient.js'

export function ProfilePage() {
  const { user, profile, refreshProfile } = useAuth()
  const [form, setForm] = useState({
    full_name: '',
    membership_id: '',
    branch: 'IEEE SB RKGIT',
    year: '',
    avatar_url: '',
  })
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    setForm((f) => ({
      ...f,
      full_name: profile?.full_name ?? user?.user_metadata?.full_name ?? '',
      membership_id: profile?.membership_id ?? '',
      branch: profile?.branch ?? 'IEEE SB RKGIT',
      year: profile?.year ?? '',
      avatar_url: profile?.avatar_url ?? '',
    }))
  }, [profile, user])

  const cardMotion = useMemo(
    () => ({
      initial: { opacity: 0, y: 14 },
      animate: { opacity: 1, y: 0 },
      transition: { duration: 0.5, ease: 'easeOut' },
    }),
    [],
  )

  async function handleSave(e) {
    e.preventDefault()
    if (!user?.id) return
    setBusy(true)
    setError(null)
    setMessage(null)

    try {
      const payload = {
        full_name: form.full_name || null,
        membership_id: form.membership_id || null,
        branch: form.branch || null,
        year: form.year || null,
        avatar_url: form.avatar_url || null,
      }

      const { error: upsertError } = await supabase
        .from('profiles')
        .upsert({ id: user.id, ...payload }, { onConflict: 'id' })

      if (upsertError) throw upsertError
      await refreshProfile()
      setMessage('Profile saved.')
    } catch (err) {
      setError(err?.message ?? 'Failed to save profile')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Shell>
      <div className="container-page py-10">
        <motion.div {...cardMotion} className="mx-auto max-w-3xl">
          <div className="card p-7">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
                  Profile
                </h1>
                <div className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                  Signed in as <span className="font-semibold">{user?.email}</span>
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white/60 px-4 py-3 text-sm dark:border-slate-800 dark:bg-slate-950/40">
                <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Membership status
                </div>
                <div className="mt-1 font-semibold text-slate-900 dark:text-white">
                  {profile?.membership_id ? 'Member' : 'Pending details'}
                </div>
              </div>
            </div>

            <form onSubmit={handleSave} className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Full name
                </label>
                <input
                  className="input mt-2"
                  value={form.full_name}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, full_name: e.target.value }))
                  }
                  autoComplete="name"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Membership ID
                </label>
                <input
                  className="input mt-2"
                  value={form.membership_id}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, membership_id: e.target.value }))
                  }
                  placeholder="e.g. 12345678"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Year
                </label>
                <input
                  className="input mt-2"
                  value={form.year}
                  onChange={(e) => setForm((f) => ({ ...f, year: e.target.value }))}
                  placeholder="e.g. 2nd Year"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Branch
                </label>
                <input
                  className="input mt-2"
                  value={form.branch}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, branch: e.target.value }))
                  }
                />
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Avatar URL
                </label>
                <input
                  className="input mt-2"
                  value={form.avatar_url}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, avatar_url: e.target.value }))
                  }
                  placeholder="https://..."
                />
              </div>

              {error ? (
                <div className="sm:col-span-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200">
                  {error}
                </div>
              ) : null}
              {message ? (
                <div className="sm:col-span-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-200">
                  {message}
                </div>
              ) : null}

              <div className="sm:col-span-2 flex flex-wrap items-center gap-3">
                <button className="btn-primary" disabled={busy}>
                  {busy ? 'Saving…' : 'Save profile'}
                </button>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  This data is stored in Supabase `public.profiles` linked to your
                  auth user id.
                </div>
              </div>
            </form>
          </div>
        </motion.div>
      </div>
    </Shell>
  )
}

