import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../../context/AuthContext'
import { fetchInvite, registerViaInvite } from '../../services/api'
import { AuroraBackground, BrandMark, Icon, ThemeMenu } from '../../components/ui'

/**
 * Public tenanted invite link redemption (/invite/:token).
 *
 * The central admin never creates credentials for another company — it mints
 * a single-use, 7-day share link. Here the recipient creates their OWN
 * Client-Portal account, which the backend attaches to the tenant node in the
 * same call, and signs straight in.
 */
type InviteState =
  | { kind: 'loading' }
  | { kind: 'invalid' }
  | { kind: 'expired' }
  | { kind: 'error'; message: string }
  | {
      kind: 'ready'
      tenantName: string
      tenantLevel: string
      expiresAt: string | null
    }

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10 text-[hsl(var(--foreground))]">
      <AuroraBackground variant="client" intensity={2} iconCount={7} />
      <div className="absolute right-4 top-4 z-20">
        <ThemeMenu compact />
      </div>
      <div className="relative z-10 w-full max-w-md">
        <div className="mb-7 text-center">
          <div className="mb-4 inline-flex items-center gap-3">
            <BrandMark size={46} />
            <span className="block text-left leading-none">
              <span className="block font-heading text-2xl font-bold tracking-tight text-shimmer">Sampada</span>
              <span className="mt-1 block text-[11px] font-semibold uppercase tracking-[0.16em] text-[hsl(var(--muted-foreground))]">
                Company Invite
              </span>
            </span>
          </div>
        </div>
        {children}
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

export default function InviteSignupPage() {
  const { token = '' } = useParams<{ token: string }>()
  const { signIn } = useAuth()
  const navigate = useNavigate()

  const [state, setState] = useState<InviteState>({ kind: 'loading' })
  const [companyName, setCompanyName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [created, setCreated] = useState(false)

  useEffect(() => {
    let cancelled = false
    const load = async () => {
      setState({ kind: 'loading' })
      try {
        const data = await fetchInvite(token)
        if (cancelled) return
        const tenant = data.invite?.tenant
        if (!tenant?.name) {
          setState({ kind: 'invalid' })
          return
        }
        setState({
          kind: 'ready',
          tenantName: tenant.name,
          tenantLevel: tenant.level || 'account',
          expiresAt: data.invite.expires_at,
        })
        setCompanyName((prev) => prev || tenant.name)
      } catch (err: any) {
        if (cancelled) return
        const status = err?.response?.status
        if (status === 404) setState({ kind: 'invalid' })
        else if (status === 410) setState({ kind: 'expired' })
        else
          setState({
            kind: 'error',
            message: err?.response?.data?.detail || 'Could not load this invite link.',
          })
      }
    }
    if (token) load()
    else setState({ kind: 'invalid' })
    return () => {
      cancelled = true
    }
  }, [token])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    const emailNorm = email.trim().toLowerCase()
    if (!companyName.trim()) {
      setError('Company name is required')
      return
    }
    if (!emailNorm || !emailNorm.includes('@')) {
      setError('A valid email is required')
      return
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters')
      return
    }
    setIsSubmitting(true)
    try {
      await registerViaInvite(token, {
        email: emailNorm,
        password,
        company_name: companyName.trim(),
      })
      setCreated(true)
      const { error: signInError } = await signIn(emailNorm, password, 'client')
      if (signInError) {
        toast.success('Account created — sign in to continue')
        setIsSubmitting(false)
        return
      }
      toast.success('Welcome aboard!')
      navigate('/client', { replace: true })
    } catch (err: any) {
      const status = err?.response?.status
      const detail = err?.response?.data?.detail
      if (status === 404) {
        setState({ kind: 'invalid' })
      } else if (status === 410) {
        setState({ kind: 'expired' })
      } else if (status === 409) {
        setError('This email is already registered — sign in instead.')
      } else if (typeof detail === 'string' && detail) {
        setError(detail)
      } else if (status === 422) {
        setError('Check the form: password must be at least 8 characters.')
      } else {
        setError(err?.message || 'Could not create the account. Please try again.')
      }
      setIsSubmitting(false)
    }
  }

  if (state.kind === 'loading') {
    return (
      <div className="relative flex min-h-screen items-center justify-center overflow-hidden">
        <AuroraBackground variant="client" intensity={1} />
        <div className="relative flex flex-col items-center gap-4">
          <div className="relative h-14 w-14">
            <div className="absolute inset-0 rounded-2xl border-2 border-[hsl(var(--primary)/0.25)]" />
            <div className="absolute inset-0 animate-spin rounded-2xl border-2 border-transparent border-t-[hsl(var(--primary))] border-r-[hsl(var(--secondary))]" />
          </div>
          <p className="text-sm font-medium text-[hsl(var(--muted-foreground))]">Loading your invite…</p>
        </div>
      </div>
    )
  }

  if (state.kind === 'invalid' || state.kind === 'expired' || state.kind === 'error') {
    const isExpired = state.kind === 'expired'
    const message =
      state.kind === 'invalid'
        ? 'This invite link is no longer valid. Ask your company admin for a fresh link.'
        : isExpired
          ? 'This invite link has expired (links are valid for 7 days). Ask your company admin for a fresh link.'
          : state.message
    return (
      <Shell>
        <div className="glass-strong rounded-3xl p-8 text-center shadow-lg">
          <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl border border-amber-500/30 bg-amber-500/10 text-amber-500">
            <Icon name="alert" size={26} />
          </div>
          <h1 className="mb-2 font-heading text-xl font-bold">
            {isExpired ? 'Invite expired' : state.kind === 'invalid' ? 'Invalid invite' : 'Something went wrong'}
          </h1>
          <p className="mb-6 text-sm text-[hsl(var(--muted-foreground))]">{message}</p>
          <Link to="/" className="btn-outline w-full !text-sm">
            Back to Sampada
          </Link>
        </div>
      </Shell>
    )
  }

  if (created) {
    return (
      <Shell>
        <div className="glass-strong rounded-3xl p-8 text-center shadow-lg">
          <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-500">
            <Icon name="check-circle" size={26} />
          </div>
          <h1 className="mb-2 font-heading text-xl font-bold">Account created for {state.tenantName}</h1>
          <p className="mb-6 text-sm text-[hsl(var(--muted-foreground))]">
            Sign in with the email and password you just chose to open your company dashboard.
          </p>
          <Link to="/auth" className="btn-primary w-full !text-sm">
            Go to sign in
            <Icon name="arrow-right" size={16} />
          </Link>
        </div>
      </Shell>
    )
  }

  return (
    <Shell>
      <div className="glass-strong relative overflow-hidden rounded-3xl p-6 shadow-lg sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-20 h-44 w-44 rounded-full bg-[hsl(var(--primary)/0.16)] blur-2xl" />
        <div className="pointer-events-none absolute -bottom-20 -left-16 h-44 w-44 rounded-full bg-[hsl(var(--secondary)/0.14)] blur-2xl" />

        <div className="relative">
          <div className="mb-5 flex items-center gap-3">
            <span className="icon-tile h-10 w-10 rounded-xl">
              <Icon name="user-plus" size={19} />
            </span>
            <div>
              <p className="text-sm font-bold">You're invited</p>
              <p className="text-[11px] text-[hsl(var(--muted-foreground))]">Create your company account</p>
            </div>
          </div>

          <div className="mb-5 text-center">
            <h1 className="font-heading text-2xl font-bold tracking-tight">
              Join <span className="text-gradient">{state.tenantName}</span>
            </h1>
            <p className="mt-1.5 text-xs leading-relaxed text-[hsl(var(--muted-foreground))]">
              You were invited to create a company account
              {state.tenantLevel === 'key_account' ? ' (key account)' : ''}.
              {state.expiresAt && (
                <>
                  {' '}
                  Link valid until{' '}
                  {new Date(state.expiresAt).toLocaleDateString(undefined, {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })}
                  .
                </>
              )}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="field-label" htmlFor="invite-company">
                Company name <span className="text-[hsl(var(--destructive))]">*</span>
              </label>
              <div className="relative">
                <Icon
                  name="building"
                  size={16}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[hsl(var(--muted-foreground))]"
                />
                <input
                  id="invite-company"
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder={state.tenantName}
                  className="input-field pl-10"
                  required
                />
              </div>
            </div>

            <div>
              <label className="field-label" htmlFor="invite-email">
                Your email <span className="text-[hsl(var(--destructive))]">*</span>
              </label>
              <div className="relative">
                <Icon
                  name="mail"
                  size={16}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[hsl(var(--muted-foreground))]"
                />
                <input
                  id="invite-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="founder@company.com"
                  autoComplete="username"
                  className="input-field pl-10"
                  required
                />
              </div>
            </div>

            <div>
              <label className="field-label" htmlFor="invite-password">
                Password <span className="text-[hsl(var(--destructive))]">*</span>
                <span className="ml-2 text-[10px] font-normal text-[hsl(var(--muted-foreground))]">min 8 characters</span>
              </label>
              <div className="relative">
                <Icon
                  name="lock"
                  size={16}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[hsl(var(--muted-foreground))]"
                />
                <input
                  id="invite-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="new-password"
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

            <button type="submit" disabled={isSubmitting} className="btn-primary w-full !py-3.5 !text-sm">
              {isSubmitting ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  Creating account…
                </>
              ) : (
                <>
                  <Icon name="sparkles" size={16} />
                  Create company account
                </>
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-xs leading-relaxed text-[hsl(var(--muted-foreground))]">
            Single-use invite — after you create your account, invite your HR team and candidates from your dashboard.
          </p>
        </div>
      </div>
    </Shell>
  )
}
