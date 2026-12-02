import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import type { UserAccount } from '../types/advent'
import * as repo from '../services/repository'
import { isSupabaseConfigured, supabase } from '../services/supabaseClient'

interface AuthContextValue {
  user: UserAccount | null
  loading: boolean
  storageMode: 'supabase' | 'local'
  refreshUser: () => Promise<void>
  signIn: (email: string, password: string) => Promise<UserAccount>
  signUp: (email: string, password: string, name?: string) => Promise<{ user: UserAccount | null; message?: string }>
  signInMagicLink: (email: string) => Promise<{ user: UserAccount | null; message: string }>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserAccount | null>(null)
  const [loading, setLoading] = useState(true)

  const refreshUser = useCallback(async () => {
    try {
      const u = await repo.getCurrentUser()
      setUser(u)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refreshUser()
    if (isSupabaseConfigured && supabase) {
      const { data } = supabase.auth.onAuthStateChange((_event, session) => {
        if (session?.user) {
          setUser({
            id: session.user.id,
            email: session.user.email || '',
            name: (session.user.user_metadata?.name as string | undefined) || undefined,
          })
        } else {
          setUser(null)
        }
        setLoading(false)
      })
      return () => data.subscription.unsubscribe()
    }
  }, [refreshUser])

  const signIn = async (email: string, password: string) => {
    const u = await repo.signInWithEmail(email, password)
    setUser(u)
    return u
  }

  const signUp = async (email: string, password: string, name?: string) => {
    const res = await repo.signUpWithEmail(email, password, name)
    if (res.user) setUser(res.user)
    return res
  }

  const signInMagicLink = async (email: string) => {
    const res = await repo.signInWithMagicLink(email)
    if (res.user) setUser(res.user)
    return res
  }

  const signOut = async () => {
    await repo.signOut()
    setUser(null)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        storageMode: isSupabaseConfigured ? 'supabase' : 'local',
        refreshUser,
        signIn,
        signUp,
        signInMagicLink,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
