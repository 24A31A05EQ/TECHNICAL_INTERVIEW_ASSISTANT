import { createContext, useContext } from 'react'
import type { Session, User } from '@supabase/supabase-js'

export interface AuthActionResult {
  error: string | null
  needsVerification?: boolean
  message?: string
}

export interface AuthContextValue {
  isConfigured: boolean
  loading: boolean
  session: Session | null
  user: User | null
  isEmailVerified: boolean
  isAuthenticated: boolean
  isPasswordRecovery: boolean
  sessionNotice: string | null
  clearSessionNotice: () => void
  signUp: (fullName: string, email: string, password: string) => Promise<AuthActionResult>
  signIn: (email: string, password: string) => Promise<AuthActionResult>
  signOut: () => Promise<void>
  resendVerification: (email: string) => Promise<AuthActionResult>
  sendPasswordReset: (email: string) => Promise<AuthActionResult>
  updatePassword: (newPassword: string) => Promise<AuthActionResult>
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return ctx
}
