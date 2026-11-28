import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { useAuth } from '../../context/useAuth'

interface ProtectedRouteProps {
  children: ReactNode
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { isConfigured, loading, isAuthenticated, user, isEmailVerified } = useAuth()
  const location = useLocation()

  // Do not block frontend testing if Supabase keys are not yet configured in .env
  if (!isConfigured) {
    return <>{children}</>
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white text-slate-900 dark:bg-[#07090d] dark:text-white">
        <div className="flex items-center gap-2.5 text-sm font-semibold">
          <Loader2 className="h-5 w-5 animate-spin text-emerald-500" />
          <span>Verifying session...</span>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    const reason = user && !isEmailVerified ? 'unverified' : 'auth-required'
    return (
      <Navigate
        to="/auth"
        replace
        state={{ from: location.pathname + location.search, reason }}
      />
    )
  }

  return <>{children}</>
}
