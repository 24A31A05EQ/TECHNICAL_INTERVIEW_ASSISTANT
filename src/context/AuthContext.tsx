import { useCallback, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import type { Session, User } from '@supabase/supabase-js'
import { isSupabaseConfigured, supabase } from '../lib/supabase'
import { AuthContext } from './useAuth'
import type { AuthActionResult } from './useAuth'

function checkEmailVerified(user: User | null): boolean {
  if (!user) return false
  return Boolean(user.email_confirmed_at || user.confirmed_at)
}

function mapSupabaseAuthError(message: string): string {
  const lower = message.toLowerCase()
  if (lower.includes('email not confirmed')) {
    return 'Please verify your email address from your inbox before signing in.'
  }
  if (lower.includes('invalid login credentials')) {
    return 'Invalid email or password. Please check your credentials and try again.'
  }
  if (lower.includes('user already registered')) {
    return 'An account with this email already exists. Try signing in or resetting your password.'
  }
  if (lower.includes('rate limit')) {
    return 'Too many requests. Please wait a moment and try again.'
  }
  return message
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured)
  const [session, setSession] = useState<Session | null>(null)
  const [user, setUser] = useState<User | null>(null)
  const [isPasswordRecovery, setIsPasswordRecovery] = useState(false)
  const [sessionNotice, setSessionNotice] = useState<string | null>(null)

  useEffect(() => {
    if (!supabase) return

    let mounted = true

    supabase.auth
      .getSession()
      .then(async ({ data, error }) => {
        if (!mounted) return
        if (error) {
          setSession(null)
          setUser(null)
          setSessionNotice('Your previous session expired or is invalid. Please sign in again.')
          setLoading(false)
          return
        }

        const activeSession = data.session
        const activeUser = activeSession?.user ?? null

        if (activeUser && !checkEmailVerified(activeUser)) {
          await supabase?.auth.signOut()
          if (!mounted) return
          setSession(null)
          setUser(null)
          setSessionNotice('Email verification is required before accessing authenticated pages.')
          setLoading(false)
          return
        }

        setSession(activeSession)
        setUser(activeUser)
        setLoading(false)
      })
      .catch(() => {
        if (!mounted) return
        setLoading(false)
      })

    const { data: listener } = supabase.auth.onAuthStateChange(async (event, nextSession) => {
      if (!mounted) return

      if (event === 'PASSWORD_RECOVERY') {
        setIsPasswordRecovery(true)
      }

      if (event === 'SIGNED_OUT') {
        setSession(null)
        setUser(null)
        setIsPasswordRecovery(false)
        return
      }

      const nextUser = nextSession?.user ?? null
      if (nextUser && !checkEmailVerified(nextUser)) {
        await supabase?.auth.signOut()
        if (!mounted) return
        setSession(null)
        setUser(null)
        setSessionNotice('Email verification is required before accessing your account.')
        return
      }

      setSession(nextSession)
      setUser(nextUser)
    })

    return () => {
      mounted = false
      listener.subscription.unsubscribe()
    }
  }, [])

  const signUp = useCallback(
    async (fullName: string, email: string, password: string): Promise<AuthActionResult> => {
      if (!supabase) {
        return { error: 'Supabase is not configured in .env yet.' }
      }
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth`,
          data: {
            full_name: fullName.trim(),
          },
        },
      })

      if (error) {
        return { error: mapSupabaseAuthError(error.message) }
      }

      if (data.session && !checkEmailVerified(data.user)) {
        await supabase.auth.signOut()
      }

      return {
        error: null,
        needsVerification: !checkEmailVerified(data.user),
        message: 'Verification email sent. Confirm your email before logging in.',
      }
    },
    [],
  )

  const signIn = useCallback(
    async (email: string, password: string): Promise<AuthActionResult> => {
      if (!supabase) {
        return { error: 'Supabase is not configured in .env yet.' }
      }
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      })

      if (error) {
        const lower = error.message.toLowerCase()
        return {
          error: mapSupabaseAuthError(error.message),
          needsVerification: lower.includes('email not confirmed'),
        }
      }

      if (!checkEmailVerified(data.user)) {
        await supabase.auth.signOut()
        return {
          error: 'Please verify your email address before accessing authenticated pages.',
          needsVerification: true,
        }
      }

      setSessionNotice(null)
      return { error: null }
    },
    [],
  )

  const signOut = useCallback(async () => {
    if (!supabase) return
    await supabase.auth.signOut()
    setSession(null)
    setUser(null)
    setIsPasswordRecovery(false)
  }, [])

  const resendVerification = useCallback(async (email: string): Promise<AuthActionResult> => {
    if (!supabase) {
      return { error: 'Supabase is not configured in .env yet.' }
    }
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email: email.trim(),
      options: {
        emailRedirectTo: `${window.location.origin}/auth`,
      },
    })
    if (error) {
      return { error: mapSupabaseAuthError(error.message) }
    }
    return {
      error: null,
      message: `Verification email resent to ${email.trim()}.`,
    }
  }, [])

  const sendPasswordReset = useCallback(async (email: string): Promise<AuthActionResult> => {
    if (!supabase) {
      return { error: 'Supabase is not configured in .env yet.' }
    }
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/auth?mode=reset`,
    })
    if (error) {
      return { error: mapSupabaseAuthError(error.message) }
    }
    return {
      error: null,
      message: `Password reset email sent to ${email.trim()}.`,
    }
  }, [])

  const updatePassword = useCallback(async (newPassword: string): Promise<AuthActionResult> => {
    if (!supabase) {
      return { error: 'Supabase is not configured in .env yet.' }
    }
    const { error } = await supabase.auth.updateUser({ password: newPassword })
    if (error) {
      return { error: mapSupabaseAuthError(error.message) }
    }
    setIsPasswordRecovery(false)
    return { error: null, message: 'Password updated successfully.' }
  }, [])

  const isEmailVerified = checkEmailVerified(user)
  const isAuthenticated = Boolean(session && user && isEmailVerified)

  return (
    <AuthContext.Provider
      value={{
        isConfigured: isSupabaseConfigured,
        loading,
        session,
        user,
        isEmailVerified,
        isAuthenticated,
        isPasswordRecovery,
        sessionNotice,
        clearSessionNotice: () => setSessionNotice(null),
        signUp,
        signIn,
        signOut,
        resendVerification,
        sendPasswordReset,
        updatePassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
