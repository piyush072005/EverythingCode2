import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { supabase } from '../lib/supabaseClient.js'

const AuthContext = createContext(null)

async function fetchProfile(userId) {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, membership_id, branch, year, avatar_url')
    .eq('id', userId)
    .maybeSingle()

  if (error) throw error
  return data ?? null
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true

    async function init() {
      const { data, error } = await supabase.auth.getSession()
      if (!mounted) return
      if (error) {
        setLoading(false)
        return
      }
      setSession(data.session)
      setUser(data.session?.user ?? null)

      if (data.session?.user?.id) {
        try {
          const p = await fetchProfile(data.session.user.id)
          if (!mounted) return
          setProfile(p)
        } catch {
          if (!mounted) return
          setProfile(null)
        }
      }
      setLoading(false)
    }

    init()

    const { data: sub } = supabase.auth.onAuthStateChange(
      async (_event, nextSession) => {
        if (!mounted) return
        setSession(nextSession)
        setUser(nextSession?.user ?? null)
        if (nextSession?.user?.id) {
          try {
            const p = await fetchProfile(nextSession.user.id)
            if (!mounted) return
            setProfile(p)
          } catch {
            if (!mounted) return
            setProfile(null)
          }
        } else {
          setProfile(null)
        }
      },
    )

    return () => {
      mounted = false
      sub?.subscription?.unsubscribe?.()
    }
  }, [])

  const value = useMemo(() => {
    const isAdmin = Boolean(user?.app_metadata?.role === 'admin')

    return {
      loading,
      session,
      user,
      profile,
      isAdmin,

      async signIn({ email, password }) {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        })
        if (error) throw error
      },

      async signUp({ email, password, fullName }) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: fullName ?? null },
          },
        })
        if (error) throw error

        // If your project has "Confirm email" enabled, the user won't be fully
        // signed-in yet. The profile will be created by DB trigger on first login.
        if (data.user?.id) {
          await supabase.from('profiles').upsert(
            {
              id: data.user.id,
              full_name: fullName ?? null,
              branch: 'IEEE SB RKGIT',
            },
            { onConflict: 'id' },
          )
        }
      },

      async signOut() {
        const { error } = await supabase.auth.signOut()
        if (error) throw error
      },

      async refreshProfile() {
        if (!user?.id) return
        const p = await fetchProfile(user.id)
        setProfile(p)
      },
    }
  }, [loading, session, user, profile])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}

