import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  MailCheck,
  ShieldAlert,
  UserPlus,
} from 'lucide-react'
import { PublicLayout } from '../components/layout/PublicLayout'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { TiltCard } from '../components/ui/TiltCard'
import { useAuth } from '../context/useAuth'

type AuthMode = 'login' | 'signup' | 'forgot' | 'reset'

interface FieldErrors {
  fullName?: string
  email?: string
  password?: string
  confirmPassword?: string
}

export function AuthPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const location = useLocation()
  const navigate = useNavigate()
  const {
    isConfigured,
    isAuthenticated,
    isPasswordRecovery,
    sessionNotice,
    clearSessionNotice,
    signUp,
    signIn,
    resendVerification,
    sendPasswordReset,
    updatePassword,
  } = useAuth()

  const paramMode = searchParams.get('mode')
  const initialMode: AuthMode =
    paramMode === 'signup'
      ? 'signup'
      : paramMode === 'forgot'
        ? 'forgot'
        : paramMode === 'reset'
          ? 'reset'
          : 'login'

  const [mode, setMode] = useState<AuthMode>(isPasswordRecovery ? 'reset' : initialMode)
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)

  const [errors, setErrors] = useState<FieldErrors>({})
  const [serverError, setServerError] = useState<string | null>(null)
  const [infoMessage, setInfoMessage] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [verificationEmail, setVerificationEmail] = useState<string | null>(null)

  const redirectState = location.state as { from?: string; reason?: string } | null
  const redirectTarget = redirectState?.from || '/dashboard'

  useEffect(() => {
    if (isConfigured && isAuthenticated && !isPasswordRecovery && mode !== 'reset') {
      navigate(redirectTarget, { replace: true })
    }
  }, [isConfigured, isAuthenticated, isPasswordRecovery, mode, navigate, redirectTarget])

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode)
    setSearchParams({ mode: nextMode })
    setErrors({})
    setServerError(null)
    setInfoMessage(null)
    setVerificationEmail(null)
    clearSessionNotice()
  }

  const validate = (): boolean => {
    const next: FieldErrors = {}
    if (mode === 'signup' && fullName.trim().length < 2) {
      next.fullName = 'Please enter your full name (at least 2 characters).'
    }
    if ((mode === 'login' || mode === 'signup' || mode === 'forgot') && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Please enter a valid email address.'
    }
    if ((mode === 'login' || mode === 'signup' || mode === 'reset') && password.length < 6) {
      next.password = 'Password must be at least 6 characters.'
    }
    if ((mode === 'signup' || mode === 'reset') && confirmPassword !== password) {
      next.confirmPassword = 'Passwords do not match.'
    }
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setServerError(null)
    setInfoMessage(null)
    if (!validate()) return

    if (!isConfigured) {
      setServerError(
        'Supabase keys are not configured in .env yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to test real authentication.',
      )
      return
    }

    setLoading(true)
    try {
      if (mode === 'signup') {
        const res = await signUp(fullName, email, password)
        if (res.error) {
          setServerError(res.error)
        } else if (res.needsVerification) {
          setVerificationEmail(email.trim())
        } else {
          navigate(redirectTarget, { replace: true })
        }
      } else if (mode === 'login') {
        const res = await signIn(email, password)
        if (res.error) {
          setServerError(res.error)
          if (res.needsVerification) {
            setVerificationEmail(email.trim())
          }
        } else {
          navigate(redirectTarget, { replace: true })
        }
      } else if (mode === 'forgot') {
        const res = await sendPasswordReset(email)
        if (res.error) {
          setServerError(res.error)
        } else {
          setInfoMessage(res.message ?? 'Password reset link sent.')
        }
      } else if (mode === 'reset') {
        const res = await updatePassword(password)
        if (res.error) {
          setServerError(res.error)
        } else {
          setInfoMessage(res.message ?? 'Password updated.')
          switchMode('login')
        }
      }
    } finally {
      setLoading(false)
    }
  }

  const handleResend = async () => {
    if (!verificationEmail) return
    setLoading(true)
    setServerError(null)
    const res = await resendVerification(verificationEmail)
    setLoading(false)
    if (res.error) {
      setServerError(res.error)
    } else {
      setInfoMessage(res.message ?? 'Verification email resent.')
    }
  }

  return (
    <PublicLayout>
      <div className="mx-auto max-w-lg px-4 py-10 sm:px-6">
        <Link
          to="/"
          className="mb-5 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-emerald-500 dark:text-slate-400"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Public Home
        </Link>

        {/* Configuration / Session Banner */}
        {!isConfigured ? (
          <div className="mb-4 flex flex-col gap-2 rounded-2xl border border-orange-500/35 bg-orange-500/10 p-3.5 text-xs text-orange-800 dark:text-orange-300">
            <div className="flex items-start gap-2.5">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-orange-500" />
              <div>
                <span className="font-bold">Supabase Keys Not Configured Yet:</span> Add{' '}
                <code className="font-mono">VITE_SUPABASE_URL</code> and{' '}
                <code className="font-mono">VITE_SUPABASE_ANON_KEY</code> to{' '}
                <code className="font-mono">.env</code> and restart the dev server to activate live
                signup, email verification, and login.
              </div>
            </div>
            <div className="flex justify-end">
              <Button variant="outline" size="sm" onClick={() => navigate('/dashboard')}>
                Continue in Local UI Preview →
              </Button>
            </div>
          </div>
        ) : (
          (sessionNotice || redirectState?.reason) && (
            <div className="mb-4 flex items-start gap-2.5 rounded-2xl border border-blue-500/30 bg-blue-500/10 p-3.5 text-xs text-blue-800 dark:text-blue-300">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-blue-500" />
              <span>
                {sessionNotice ||
                  (redirectState?.reason === 'unverified'
                    ? 'Please verify your email address before accessing authenticated pages.'
                    : 'Sign in with a verified account to access your dashboard and saved progress.')}
              </span>
            </div>
          )
        )}

        <TiltCard glow="green" maxTilt={2} className="p-6 sm:p-8">
          <div className="flex items-center justify-between gap-2">
            <Badge color="green" dot>
              Authentication
            </Badge>
            <Badge color={isConfigured ? 'blue' : 'orange'}>
              {isConfigured ? 'Supabase Connected' : 'Keys Pending'}
            </Badge>
          </div>

          <h1 className="mt-3 text-2xl font-extrabold text-slate-950 dark:text-white">
            {mode === 'login'
              ? 'Sign in to PrepForge AI'
              : mode === 'signup'
                ? 'Create your PrepForge account'
                : mode === 'forgot'
                  ? 'Reset your password'
                  : 'Choose a new password'}
          </h1>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            {mode === 'login'
              ? 'Verified email required before accessing protected workspace pages.'
              : mode === 'signup'
                ? 'You will receive an email verification link before your first login.'
                : mode === 'forgot'
                  ? 'Enter your account email to receive a password reset link.'
                  : 'Enter a new password (minimum 6 characters).'}
          </p>

          {(mode === 'login' || mode === 'signup') && (
            <div className="mt-5 grid grid-cols-2 rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-slate-800 dark:bg-[#090d14]">
              <button
                type="button"
                onClick={() => switchMode('login')}
                className={`rounded-lg py-2 text-xs font-bold transition-colors cursor-pointer ${
                  mode === 'login'
                    ? 'bg-emerald-500 text-slate-950'
                    : 'text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => switchMode('signup')}
                className={`rounded-lg py-2 text-xs font-bold transition-colors cursor-pointer ${
                  mode === 'signup'
                    ? 'bg-emerald-500 text-slate-950'
                    : 'text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                Sign Up
              </button>
            </div>
          )}

          {verificationEmail ? (
            <div className="mt-6 space-y-4 rounded-2xl border border-emerald-500/35 bg-emerald-500/10 p-5 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/20 text-emerald-500">
                <MailCheck className="h-6 w-6" />
              </div>
              <h2 className="text-base font-extrabold text-slate-950 dark:text-white">
                Verify Your Email Address
              </h2>
              <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                Please open the verification link sent to{' '}
                <span className="font-mono font-bold">{verificationEmail}</span>. Unverified
                accounts cannot access authenticated pages.
              </p>
              {infoMessage && (
                <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  {infoMessage}
                </p>
              )}
              {serverError && (
                <p className="text-xs font-semibold text-orange-600 dark:text-orange-400">
                  {serverError}
                </p>
              )}
              <div className="flex flex-wrap justify-center gap-2.5 pt-2">
                <Button variant="outline" size="sm" onClick={handleResend} disabled={loading}>
                  Resend Verification Email
                </Button>
                <Button variant="primary" size="sm" onClick={() => switchMode('login')}>
                  Back to Sign In
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
              {serverError && (
                <div className="flex items-start gap-2 rounded-xl border border-orange-500/35 bg-orange-500/10 p-3 text-xs text-orange-700 dark:text-orange-300">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-orange-500" />
                  <span>{serverError}</span>
                </div>
              )}

              {infoMessage && (
                <div className="flex items-start gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-3 text-xs text-emerald-700 dark:text-emerald-300">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                  <span>{infoMessage}</span>
                </div>
              )}

              {mode === 'signup' && (
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Full Name
                  </label>
                  <div className="relative">
                    <UserPlus className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => {
                        setFullName(e.target.value)
                        if (errors.fullName) setErrors((p) => ({ ...p, fullName: undefined }))
                      }}
                      placeholder="Jordan Patel"
                      className={`h-10 w-full rounded-xl border bg-white pl-9 pr-3 text-sm focus:outline-none dark:bg-[#090d14] ${
                        errors.fullName
                          ? 'border-orange-500'
                          : 'border-slate-200 focus:border-emerald-500 dark:border-slate-800'
                      }`}
                    />
                  </div>
                  {errors.fullName && (
                    <p className="mt-1 flex items-center gap-1 text-xs text-orange-600 dark:text-orange-400">
                      <AlertCircle className="h-3.5 w-3.5" />
                      {errors.fullName}
                    </p>
                  )}
                </div>
              )}

              {(mode === 'login' || mode === 'signup' || mode === 'forgot') && (
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value)
                        if (errors.email) setErrors((p) => ({ ...p, email: undefined }))
                      }}
                      placeholder="you@domain.com"
                      className={`h-10 w-full rounded-xl border bg-white pl-9 pr-3 text-sm focus:outline-none dark:bg-[#090d14] ${
                        errors.email
                          ? 'border-orange-500'
                          : 'border-slate-200 focus:border-emerald-500 dark:border-slate-800'
                      }`}
                    />
                  </div>
                  {errors.email && (
                    <p className="mt-1 flex items-center gap-1 text-xs text-orange-600 dark:text-orange-400">
                      <AlertCircle className="h-3.5 w-3.5" />
                      {errors.email}
                    </p>
                  )}
                </div>
              )}

              {(mode === 'login' || mode === 'signup' || mode === 'reset') && (
                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {mode === 'reset' ? 'New Password' : 'Password'}
                    </label>
                    {mode === 'login' && (
                      <button
                        type="button"
                        onClick={() => switchMode('forgot')}
                        className="text-xs font-semibold text-blue-500 hover:underline cursor-pointer"
                      >
                        Forgot password?
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value)
                        if (errors.password) setErrors((p) => ({ ...p, password: undefined }))
                      }}
                      placeholder="Minimum 6 characters"
                      className={`h-10 w-full rounded-xl border bg-white pl-9 pr-10 text-sm focus:outline-none dark:bg-[#090d14] ${
                        errors.password
                          ? 'border-orange-500'
                          : 'border-slate-200 focus:border-emerald-500 dark:border-slate-800'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {errors.password && (
                    <p className="mt-1 flex items-center gap-1 text-xs text-orange-600 dark:text-orange-400">
                      <AlertCircle className="h-3.5 w-3.5" />
                      {errors.password}
                    </p>
                  )}
                </div>
              )}

              {(mode === 'signup' || mode === 'reset') && (
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type={showConfirm ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => {
                        setConfirmPassword(e.target.value)
                        if (errors.confirmPassword) {
                          setErrors((p) => ({ ...p, confirmPassword: undefined }))
                        }
                      }}
                      placeholder="Re-enter password"
                      className={`h-10 w-full rounded-xl border bg-white pl-9 pr-10 text-sm focus:outline-none dark:bg-[#090d14] ${
                        errors.confirmPassword
                          ? 'border-orange-500'
                          : 'border-slate-200 focus:border-emerald-500 dark:border-slate-800'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirm((v) => !v)}
                      aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                    >
                      {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {errors.confirmPassword && (
                    <p className="mt-1 flex items-center gap-1 text-xs text-orange-600 dark:text-orange-400">
                      <AlertCircle className="h-3.5 w-3.5" />
                      {errors.confirmPassword}
                    </p>
                  )}
                </div>
              )}

              <Button type="submit" variant="primary" size="lg" className="w-full" disabled={loading}>
                {loading ? (
                  <span className="inline-flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Connecting to Supabase...
                  </span>
                ) : mode === 'login' ? (
                  'Sign In'
                ) : mode === 'signup' ? (
                  'Create Account'
                ) : mode === 'forgot' ? (
                  'Send Reset Link'
                ) : (
                  'Update Password'
                )}
              </Button>

              <p className="pt-1 text-center text-xs text-slate-500 dark:text-slate-400">
                {mode === 'login' ? (
                  <>
                    Don&apos;t have an account?{' '}
                    <button
                      type="button"
                      onClick={() => switchMode('signup')}
                      className="font-semibold text-emerald-500 hover:underline cursor-pointer"
                    >
                      Sign Up
                    </button>
                  </>
                ) : (
                  <>
                    Remember your password?{' '}
                    <button
                      type="button"
                      onClick={() => switchMode('login')}
                      className="font-semibold text-blue-500 hover:underline cursor-pointer"
                    >
                      Back to Sign In
                    </button>
                  </>
                )}
              </p>
            </form>
          )}

          <div className="mt-5 flex items-center gap-2 border-t border-slate-200 pt-4 text-[11px] text-slate-500 dark:border-slate-800 dark:text-slate-400">
            <KeyRound className="h-3.5 w-3.5 shrink-0 text-blue-500" />
            <span>Only public Supabase anon key is used client-side; RLS protects user rows.</span>
          </div>
        </TiltCard>
      </div>
    </PublicLayout>
  )
}
