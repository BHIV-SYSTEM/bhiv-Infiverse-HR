import { useState, useEffect } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../../context/AuthContext'
import { AuroraBackground, BrandMark, Icon, ThemeMenu } from '../../components/ui'

/**
 * Platform admin sign-in — the admin link target (/admin/login).
 *
 * Signs into the multi-tenant hierarchy at platform scope (BHIV / Sampada
 * operators managing key accounts such as SVA). Key accounts themselves keep
 * signing in through the regular client portal with their CP credentials.
 */
export default function AdminLoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const searchParams = useSearchParams()[0]

  // Allow /admin/login?next=/admin/tenants style deep links
  const nextPath = searchParams.get('next') || '/admin/tenants'

  useEffect(() => {
    const urlEmail = searchParams.get('email')
    if (urlEmail && !email) setEmail(urlEmail)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!email.trim() || !password) {
      setError('Email and password are required')
      return
    }
    setIsLoading(true)
    try {
      const { error: signInError } = await signIn(email.trim(), password, 'admin')
      if (signInError) {
        const message =
          typeof signInError === 'string'
            ? signInError
            : signInError?.error || signInError?.message || 'Invalid credentials'
        setError(message)
        toast.error(message)
        setIsLoading(false)
        return
      }
      toast.success('Welcome, Platform Admin!')
      navigate(nextPath, { replace: true })
    } catch (err: any) {
      const message = err?.message || 'Sign in failed. Please try again.'
      setError(message)
      toast.error(message)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10 text-[hsl(var(--foreground))]">
      <AuroraBackground variant="admin" intensity={2} iconCount={7} />

      <div className="absolute right-4 top-4 z-20">
        <ThemeMenu compact />
      </div>

      <div className="relative z-10 w-full max-w-md">
        {/* Branding */}
        <div className="mb-7 text-center">
          <div className="mb-5 inline-flex items-center gap-3">
            <BrandMark size={48} />
            <span className="block text-left leading-none">
              <span className="block font-heading text-2xl font-bold tracking-tight text-shimmer">Sampada</span>
              <span className="mt-1 block text-[11px] font-semibold uppercase tracking-[0.16em] text-[hsl(var(--muted-foreground))]">
                Platform Administration
              </span>
            </span>
          </div>
          <h1 className="font-heading text-3xl font-bold tracking-tight">
            Admin <span className="text-gradient">sign in</span>
          </h1>
          <p className="mt-2 text-sm text-[hsl(var(--muted-foreground))]">
            Manage the tenant hierarchy and key accounts
          </p>
        </div>

        {/* Form card */}
        <div className="glass-strong relative overflow-hidden rounded-3xl p-6 shadow-lg sm:p-8">
          <div className="pointer-events-none absolute -right-16 -top-20 h-44 w-44 rounded-full bg-[hsl(var(--primary)/0.16)] blur-2xl" />
          <div className="pointer-events-none absolute -bottom-20 -left-16 h-44 w-44 rounded-full bg-[hsl(var(--secondary)/0.14)] blur-2xl" />

          <div className="relative">
            <div className="mb-5 flex items-center gap-3">
              <span className="icon-tile h-10 w-10 rounded-xl">
                <Icon name="shield" size={19} />
              </span>
              <div>
                <p className="text-sm font-bold">Secure admin access</p>
                <p className="text-[11px] text-[hsl(var(--muted-foreground))]">Tenant-scoped, audited sign-in</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="field-label" htmlFor="admin-email">
                  Admin email <span className="text-[hsl(var(--destructive))]">*</span>
                </label>
                <div className="relative">
                  <Icon
                    name="mail"
                    size={16}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[hsl(var(--muted-foreground))]"
                  />
                  <input
                    id="admin-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@sampada.hr"
                    autoComplete="username"
                    className="input-field pl-10"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="field-label" htmlFor="admin-password">
                  Password <span className="text-[hsl(var(--destructive))]">*</span>
                </label>
                <div className="relative">
                  <Icon
                    name="lock"
                    size={16}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[hsl(var(--muted-foreground))]"
                  />
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    autoComplete="current-password"
                    className="input-field pl-10 pr-11"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-md text-[hsl(var(--muted-foreground))] transition-colors hover:bg-[hsl(var(--muted))] hover:text-[hsl(var(--foreground))]"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    <Icon name={showPassword ? 'eye-off' : 'eye'} size={17} />
                  </button>
                </div>
              </div>

              {error && (
                <div className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-600 dark:text-red-400">
                  <Icon name="alert" size={16} className="mt-0.5 shrink-0" />
                  {error}
                </div>
              )}

              <button type="submit" disabled={isLoading} className="btn-primary w-full !py-3.5 !text-sm">
                {isLoading ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    Signing in…
                  </>
                ) : (
                  <>
                    <Icon name="login" size={17} />
                    Sign in as admin
                  </>
                )}
              </button>
            </form>

            <p className="mt-6 text-center text-xs leading-relaxed text-[hsl(var(--muted-foreground))]">
              Platform scope — key accounts (e.g. SVA) and their clients sign in through the regular client portal.
            </p>
          </div>
        </div>

        <div className="mt-6 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[hsl(var(--muted-foreground))] transition-colors hover:text-[hsl(var(--foreground))]"
          >
            <Icon name="arrow-left" size={15} />
            Back to Sampada
          </Link>
        </div>
      </div>
    </div>
  )
}
