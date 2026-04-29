import { useMemo, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Shell } from '../components/Shell.jsx'
import { useAuth } from '../state/AuthProvider.jsx'

export function AuthPage() {
  const { signIn, signUp, user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from || '/profile'

  const [mode, setMode] = useState('signin') // signin | signup
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  const cardMotion = useMemo(
    () => ({
      initial: { opacity: 0, y: 14 },
      animate: { opacity: 1, y: 0 },
      transition: { duration: 0.5, ease: 'easeOut' },
    }),
    [],
  )

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)
    setBusy(true)
    try {
      if (mode === 'signin') {
        await signIn({ email, password })
        navigate(from, { replace: true })
      } else {
        await signUp({ email, password, fullName })
        navigate('/profile', { replace: true })
      }
    } catch (err) {
      setError(err?.message ?? 'Authentication failed')
    } finally {
      setBusy(false)
    }
  }

  if (user) {
    return (
      <Shell>
        <div className="container-page py-12">
          <div className="card p-6">
            <div className="text-sm text-slate-600 dark:text-slate-300">
              You’re already signed in.
            </div>
            <div className="mt-4 flex gap-3">
              <Link className="btn-primary" to="/profile">
                Go to profile
              </Link>
              <Link className="btn-ghost" to="/">
                Back home
              </Link>
            </div>
          </div>
        </div>
      </Shell>
    )
  }

  return (
    <Shell>
      <div className="container-page py-12">
        <motion.div {...cardMotion} className="mx-auto max-w-xl">
          <div className="card p-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
                Member access
              </h1>
              <div className="flex rounded-xl border border-slate-200 bg-white/60 p-1 dark:border-slate-800 dark:bg-slate-950/40">
                <button
                  type="button"
                  onClick={() => setMode('signin')}
                  className={[
                    'rounded-lg px-3 py-2 text-sm font-semibold transition',
                    mode === 'signin'
                      ? 'bg-ieee-blue text-white'
                      : 'text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-900/60',
                  ].join(' ')}
                >
                  Sign in
                </button>
                <button
                  type="button"
                  onClick={() => setMode('signup')}
                  className={[
                    'rounded-lg px-3 py-2 text-sm font-semibold transition',
                    mode === 'signup'
                      ? 'bg-ieee-blue text-white'
                      : 'text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-900/60',
                  ].join(' ')}
                >
                  Sign up
                </button>
              </div>
            </div>

            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              Use your email and password. Your profile details can be completed
              after sign-in.
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              {mode === 'signup' ? (
                <div>
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Full name
                  </label>
                  <input
                    className="input mt-2"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Piyush Kumar"
                    autoComplete="name"
                  />
                </div>
              ) : null}

              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Email
                </label>
                <input
                  className="input mt-2"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@domain.com"
                  autoComplete="email"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Password
                </label>
                <input
                  className="input mt-2"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete={
                    mode === 'signin' ? 'current-password' : 'new-password'
                  }
                  placeholder="••••••••"
                />
              </div>

              {error ? (
                <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200">
                  {error}
                </div>
              ) : null}

              <button className="btn-primary w-full" disabled={busy}>
                {busy
                  ? 'Please wait…'
                  : mode === 'signin'
                    ? 'Sign in'
                    : 'Create account'}
              </button>

              <div className="text-center text-xs text-slate-500 dark:text-slate-400">
                By continuing, you agree to follow IEEE SB community guidelines.
              </div>
            </form>
          </div>
        </motion.div>
      </div>
    </Shell>
  )
}

