import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { useEffect, useMemo, useState } from 'react'
import { supabase } from '../lib/supabaseClient.js'
import { Shell } from '../components/Shell.jsx'

function formatDateTime(iso) {
  try {
    return new Date(iso).toLocaleString()
  } catch {
    return iso
  }
}

export function LandingPage() {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true
    async function load() {
      setLoading(true)
      const { data, error } = await supabase
        .from('events')
        .select('id, title, description, location, starts_at')
        .eq('published', true)
        .gte('starts_at', new Date().toISOString())
        .order('starts_at', { ascending: true })
        .limit(6)

      if (!mounted) return
      if (error) {
        setEvents([])
        setLoading(false)
        return
      }
      setEvents(data ?? [])
      setLoading(false)
    }

    load()
    return () => {
      mounted = false
    }
  }, [])

  const hero = useMemo(
    () => ({
      initial: { opacity: 0, y: 14 },
      animate: { opacity: 1, y: 0 },
      transition: { duration: 0.6, ease: 'easeOut' },
    }),
    [],
  )

  return (
    <Shell>
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(900px_circle_at_20%_10%,rgba(0,98,155,0.18),transparent_55%),radial-gradient(900px_circle_at_80%_0%,rgba(0,98,155,0.10),transparent_60%)]" />
        <div className="container-page relative py-14 sm:py-20">
          <motion.div {...hero} className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-ieee-blue/20 bg-ieee-blue/10 px-3 py-1 text-xs font-semibold text-ieee-blue dark:border-ieee-blue/30 dark:bg-ieee-blue/20 dark:text-white">
              Tech-focused • Professional • Student-led
            </div>
            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-5xl">
              IEEE Student Branch, RKGIT
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-700 dark:text-slate-200 sm:text-lg">
              A community for builders, researchers, and curious minds. Learn,
              collaborate, and ship impactful projects—together.
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link className="btn-primary" to="/auth">
                Member sign in
              </Link>
              <a className="btn-ghost" href="#about">
                Learn about us
              </a>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: 'easeOut', delay: 0.1 }}
            className="mt-10 grid gap-4 sm:grid-cols-3"
          >
            <div className="card p-5">
              <div className="text-sm font-semibold text-slate-900 dark:text-white">
                Workshops
              </div>
              <div className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                Hands-on sessions in web, AI, cloud and embedded.
              </div>
            </div>
            <div className="card p-5">
              <div className="text-sm font-semibold text-slate-900 dark:text-white">
                Research & Projects
              </div>
              <div className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                Collaborate on meaningful, resume-ready work.
              </div>
            </div>
            <div className="card p-5">
              <div className="text-sm font-semibold text-slate-900 dark:text-white">
                Community
              </div>
              <div className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                Meet peers, mentors, and grow your network.
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <section id="about" className="container-page py-12 sm:py-16">
        <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
          <div className="card p-7">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              About us
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              The IEEE Student Branch at RKGIT empowers students through
              technical events, speaker sessions, hackathons, and collaborative
              projects. We focus on practical learning, leadership, and
              building a strong engineering culture.
            </p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-white/60 p-4 text-sm dark:border-slate-800 dark:bg-slate-950/40">
                <div className="font-semibold text-slate-900 dark:text-white">
                  IEEE Palette
                </div>
                <div className="mt-1 text-slate-600 dark:text-slate-300">
                  Royal Blue + White, with a clean dark mode.
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white/60 p-4 text-sm dark:border-slate-800 dark:bg-slate-950/40">
                <div className="font-semibold text-slate-900 dark:text-white">
                  Subtle motion
                </div>
                <div className="mt-1 text-slate-600 dark:text-slate-300">
                  Polished entrance animations via Framer Motion.
                </div>
              </div>
            </div>
          </div>

          <div className="card p-7">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                Upcoming events
              </h2>
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Powered by Supabase
              </span>
            </div>

            {loading ? (
              <div className="mt-4 text-sm text-slate-600 dark:text-slate-300">
                Loading events…
              </div>
            ) : events.length === 0 ? (
              <div className="mt-4 text-sm text-slate-600 dark:text-slate-300">
                No upcoming events yet. Check back soon.
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                {events.map((e) => (
                  <div
                    key={e.id}
                    className="rounded-xl border border-slate-200 bg-white/60 p-4 dark:border-slate-800 dark:bg-slate-950/40"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="font-semibold text-slate-900 dark:text-white">
                        {e.title}
                      </div>
                      <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                        {formatDateTime(e.starts_at)}
                      </div>
                    </div>
                    {e.location ? (
                      <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        {e.location}
                      </div>
                    ) : null}
                    {e.description ? (
                      <div className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                        {e.description}
                      </div>
                    ) : null}
                  </div>
                ))}
              </div>
            )}

            <div className="mt-6">
              <Link className="btn-primary" to="/account">
                View member account
              </Link>
            </div>
          </div>
        </div>
      </section>
    </Shell>
  )
}

