import { useState, useEffect } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../../context/AuthContext'
import { authStorage } from '../../utils/authStorage'
import { AuroraBackground, BrandMark, FloatingIcons, Icon, ThemeMenu, type IconName } from '../../components/ui'

type AuthMode = 'login' | 'signup'
type UserRole = 'candidate' | 'recruiter' | 'client'

const roleConfig = {
  candidate: {
    title: 'Candidate',
    gradient: 'from-blue-500 to-cyan-500',
    redirectPath: '/candidate/dashboard',
  },
  recruiter: {
    title: 'Recruiter',
    gradient: 'from-emerald-500 to-teal-500',
    redirectPath: '/recruiter',
  },
  client: {
    title: 'Client',
    gradient: 'from-purple-500 to-pink-500',
    redirectPath: '/client',
  },
}

const roleCards: { id: UserRole; label: string; hint: string; icon: IconName }[] = [
  { id: 'candidate', label: 'Candidate', hint: 'Find & apply', icon: 'user' },
  { id: 'recruiter', label: 'Recruiter', hint: 'Hire talent', icon: 'briefcase' },
  { id: 'client', label: 'Client', hint: 'Review hires', icon: 'building' },
]

const valueProps: { icon: IconName; title: string; copy: string }[] = [
  { icon: 'target', title: 'AI-assisted matching', copy: 'Rank candidates on skills, context and intent.' },
  { icon: 'shield', title: 'NDA-first workflows', copy: 'Document gates keep every engagement compliant.' },
  { icon: 'activity', title: 'Live hiring signals', copy: 'See pipeline health across every portal in real time.' },
]

export default function AuthPage() {
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()

  // Get initial mode from URL query parameter, default to 'login'
  const urlMode = searchParams.get('mode')
  const initialMode = (urlMode === 'signup' ? 'signup' : 'login') as AuthMode
  const [mode, setMode] = useState<AuthMode>(initialMode)
  const [isLoading, setIsLoading] = useState(false)

  // Role selection state (only for signup)
  const [selectedRole, setSelectedRole] = useState<UserRole>('candidate')

  // Sync mode with URL parameter when URL changes
  useEffect(() => {
    const currentUrlMode = searchParams.get('mode')
    if (currentUrlMode === 'signup' || currentUrlMode === 'login') {
      const newMode = currentUrlMode as AuthMode
      if (mode !== newMode) {
        setMode(newMode)
      }
    }
  }, [searchParams, mode])

  // Helper to change mode and update URL
  const handleModeChange = (newMode: AuthMode) => {
    setMode(newMode)
    setSearchParams({ mode: newMode }, { replace: true })
  }

  // State for form data
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    fullName: '',
    company: '',
    phone: '',
  })

  // State for validation errors
  const [errors, setErrors] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    fullName: '',
    company: '',
    phone: '',
  })

  // Validation functions
  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/
    return emailRegex.test(email)
  }

  const validatePassword = (password: string): { isValid: boolean; message: string } => {
    if (password.length < 6) {
      return { isValid: false, message: 'Password must be at least 6 characters' }
    }
    if (!/(?=.*[a-z])(?=.*[A-Z])/.test(password)) {
      return { isValid: false, message: 'Password must contain at least one uppercase and one lowercase letter' }
    }
    if (!/(?=.*\d)/.test(password)) {
      return { isValid: false, message: 'Password must contain at least one number' }
    }
    if (!/(?=.*[@$!%*?&])/.test(password)) {
      return { isValid: false, message: 'Password must contain at least one special character (@$!%*?&)' }
    }
    return { isValid: true, message: '' }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    if (name === 'role') {
      setSelectedRole(value as UserRole)
      if (name === 'role' && value !== 'client') {
        setErrors((prev) => ({ ...prev, company: '' }))
      }
    } else {
      setFormData({ ...formData, [name]: value })

      // Clear specific error when user starts typing
      if (errors[name as keyof typeof errors]) {
        setErrors((prev) => ({ ...prev, [name]: '' }))
      }

      // Real-time validation
      if (name === 'email') {
        if (value && !validateEmail(value)) {
          setErrors((prev) => ({ ...prev, email: 'Please enter a valid email address' }))
        } else {
          setErrors((prev) => ({ ...prev, email: '' }))
        }
      } else if (name === 'password') {
        if (value) {
          const passwordValidation = validatePassword(value)
          if (!passwordValidation.isValid) {
            setErrors((prev) => ({ ...prev, password: passwordValidation.message }))
          } else {
            setErrors((prev) => ({ ...prev, password: '' }))
          }
        } else {
          setErrors((prev) => ({ ...prev, password: '' }))
        }
      } else if (name === 'confirmPassword') {
        if (value && value !== formData.password) {
          setErrors((prev) => ({ ...prev, confirmPassword: 'Passwords do not match' }))
        } else {
          setErrors((prev) => ({ ...prev, confirmPassword: '' }))
        }
      }
    }
  }

  const { signIn, signUp, userRole } = useAuth()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    // Clear previous errors
    setErrors({
      email: '',
      password: '',
      confirmPassword: '',
      fullName: '',
      company: '',
      phone: '',
    })

    // Perform comprehensive validation
    let hasErrors = false
    const newErrors = { ...errors }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required'
      hasErrors = true
    } else if (!validateEmail(formData.email)) {
      newErrors.email = 'Please enter a valid email address'
      hasErrors = true
    }

    if (!formData.password.trim()) {
      newErrors.password = 'Password is required'
      hasErrors = true
    } else {
      const passwordValidation = validatePassword(formData.password)
      if (!passwordValidation.isValid) {
        newErrors.password = passwordValidation.message
        hasErrors = true
      }
    }

    if (mode === 'signup') {
      if (!formData.fullName.trim()) {
        newErrors.fullName = 'Full name is required'
        hasErrors = true
      }

      if (selectedRole === 'client' && !formData.company.trim()) {
        newErrors.company = 'Company name is required for clients'
        hasErrors = true
      }

      if (!formData.confirmPassword.trim()) {
        newErrors.confirmPassword = 'Please confirm your password'
        hasErrors = true
      } else if (formData.password !== formData.confirmPassword) {
        newErrors.confirmPassword = 'Passwords do not match'
        hasErrors = true
      }
    }

    if (hasErrors) {
      setErrors(newErrors)
      toast.error('Please fix the validation errors before submitting')
      setIsLoading(false)
      return
    }

    try {
      if (mode === 'signup') {
        const { error } = await signUp(formData.email, formData.password, {
          name: formData.fullName,
          role: selectedRole,
          company: formData.company || undefined,
          phone: formData.phone || undefined,
        })

        if (error) {
          const errorMsg = error || ''

          if (
            errorMsg.toLowerCase().includes('already registered') ||
            errorMsg.toLowerCase().includes('user already registered') ||
            errorMsg.toLowerCase().includes('already exists') ||
            errorMsg.toLowerCase().includes('email address is already') ||
            errorMsg.toLowerCase().includes('already been registered') ||
            errorMsg.toLowerCase().includes('duplicate') ||
            errorMsg.toLowerCase().includes('unique constraint')
          ) {
            setErrors((prev) => ({
              ...prev,
              email: 'This email is already registered. Please use a different email or login instead.',
            }))
            toast.error('This email is already registered. Please use a different email or login instead.')
          } else if (
            errorMsg.toLowerCase().includes('network') ||
            errorMsg.toLowerCase().includes('timeout') ||
            errorMsg.toLowerCase().includes('server') ||
            errorMsg.toLowerCase().includes('connection')
          ) {
            toast.error('Network error. Please check your connection and try again.')
          } else {
            toast.error(errorMsg || 'Signup failed. Please try again.')
          }
          setIsLoading(false)
          return
        }

        const storedRole = authStorage.getItem('user_role') || selectedRole

        toast.success(`Account created successfully as ${roleConfig[storedRole as UserRole]?.title || selectedRole}!`)
        setIsLoading(false)
        navigate(roleConfig[storedRole as UserRole]?.redirectPath || roleConfig[selectedRole].redirectPath)
      } else {
        const { error } = await signIn(formData.email, formData.password)

        if (error) {
          const errorMsg = error || ''

          if (
            errorMsg.toLowerCase().includes('invalid credentials') ||
            errorMsg.toLowerCase().includes('incorrect') ||
            errorMsg.toLowerCase().includes('wrong') ||
            errorMsg.toLowerCase().includes('failed')
          ) {
            setErrors((prev) => ({ ...prev, email: 'Invalid email or password', password: 'Invalid email or password' }))
            toast.error('Invalid email or password. Please try again.')
          } else if (
            errorMsg.toLowerCase().includes('network') ||
            errorMsg.toLowerCase().includes('timeout') ||
            errorMsg.toLowerCase().includes('server') ||
            errorMsg.toLowerCase().includes('connection')
          ) {
            toast.error('Network error. Please check your connection and try again.')
          } else {
            toast.error(errorMsg || 'Login failed. Please check your credentials.')
          }
          setIsLoading(false)
          return
        }

        const roleFromStorage = authStorage.getItem('user_role') as UserRole
        const roleFromContext = userRole as UserRole

        let finalRole: UserRole = (roleFromContext || roleFromStorage) as UserRole

        if (!finalRole || !['candidate', 'recruiter', 'client'].includes(finalRole)) {
          finalRole = 'candidate'
        }

        toast.success(`Login successful as ${roleConfig[finalRole].title}!`)
        setIsLoading(false)
        navigate(roleConfig[finalRole].redirectPath)
      }
    } catch (err: any) {
      console.error('Authentication error:', err)

      if (err.name === 'TypeError' && err.message.includes('fetch')) {
        toast.error('Network error. Please check your connection and try again.')
      } else {
        toast.error(err.message || 'An unexpected error occurred. Please try again.')
      }
      setIsLoading(false)
    }
  }

  const passwordChecks = [
    { label: '6+ characters', ok: formData.password.length >= 6 },
    { label: 'Upper & lower', ok: /(?=.*[a-z])(?=.*[A-Z])/.test(formData.password) },
    { label: 'A number', ok: /(?=.*\d)/.test(formData.password) },
    { label: 'A symbol', ok: /(?=.*[@$!%*?&])/.test(formData.password) },
  ]

  const inputClass = (field: keyof typeof errors) =>
    `input-field ${errors[field] ? 'border-red-500/70 focus:border-red-500/80' : ''}`

  const passwordToggle = (visible: boolean, onToggle: () => void, label: string) => (
    <button
      type="button"
      tabIndex={-1}
      className="absolute right-3 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-md text-[hsl(var(--muted-foreground))] transition-colors hover:bg-[hsl(var(--muted))] hover:text-[hsl(var(--foreground))]"
      onClick={onToggle}
      aria-label={label}
    >
      <Icon name={visible ? 'eye-off' : 'eye'} size={17} />
    </button>
  )

  return (
    <div className="relative min-h-screen overflow-hidden text-[hsl(var(--foreground))]">
      <AuroraBackground variant="auth" intensity={2} iconCount={8} />

      {/* Top bar */}
      <header className="relative z-20 mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <Link to="/welcome" className="flex items-center gap-2.5">
          <BrandMark size={38} />
          <span className="font-heading text-lg font-bold tracking-tight text-shimmer sm:text-xl">Sampada</span>
        </Link>
        <div className="flex items-center gap-2">
          <Link
            to="/welcome"
            className="hidden items-center gap-1.5 rounded-lg px-3 py-2 text-[13px] font-semibold text-[hsl(var(--muted-foreground))] transition-colors hover:bg-[hsl(var(--muted))] hover:text-[hsl(var(--foreground))] sm:flex"
          >
            <Icon name="compass" size={15} />
            Explore
          </Link>
          <ThemeMenu />
        </div>
      </header>

      <main className="relative z-10 mx-auto grid w-full max-w-7xl gap-10 px-4 pb-12 pt-2 sm:px-6 lg:grid-cols-[1.05fr_minmax(0,30rem)] lg:items-center lg:gap-16 lg:px-8 lg:pb-20 lg:pt-8">
        {/* ---------- Brand / value panel ---------- */}
        <section className="relative hidden lg:block">
          <FloatingIcons variant="auth" count={6} />
          <div className="relative">
            <span className="inline-flex items-center gap-2 rounded-full border border-[hsl(var(--primary)/0.28)] bg-[hsl(var(--primary)/0.08)] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[hsl(var(--primary))]">
              <span className="h-1.5 w-1.5 rounded-full bg-[hsl(var(--primary))] animate-pulse" />
              AI-assisted hiring workspace
            </span>

            <h1 className="mt-6 max-w-xl font-heading text-4xl font-bold leading-[1.08] tracking-tight xl:text-5xl">
              Hire with clarity.{' '}
              <span className="text-gradient">Grow with confidence.</span>
            </h1>
            <p className="mt-5 max-w-lg text-[15px] leading-relaxed text-[hsl(var(--muted-foreground))]">
              Sampada connects recruiters, clients and candidates in one beautifully simple workspace — from the first
              job post to the signed offer.
            </p>

            <div className="mt-8 space-y-3">
              {valueProps.map((item) => (
                <div
                  key={item.title}
                  className="group flex items-start gap-3 rounded-2xl border border-[hsl(var(--border)/0.75)] bg-[hsl(var(--surface)/0.62)] p-3.5 backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:border-[hsl(var(--primary)/0.35)] hover:shadow-soft"
                >
                  <span className="icon-tile-soft h-9 w-9 rounded-lg transition-transform duration-300 group-hover:scale-110">
                    <Icon name={item.icon} size={17} />
                  </span>
                  <span>
                    <span className="block text-sm font-bold">{item.title}</span>
                    <span className="mt-0.5 block text-xs text-[hsl(var(--muted-foreground))]">{item.copy}</span>
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-8 flex items-center gap-6 border-t border-[hsl(var(--border)/0.7)] pt-6">
              {[
                { value: '10K+', label: 'Talent profiles' },
                { value: '95%', label: 'Match accuracy' },
                { value: '50%', label: 'Time saved' },
              ].map((stat) => (
                <div key={stat.label}>
                  <p className="font-heading text-2xl font-bold text-gradient">{stat.value}</p>
                  <p className="text-[11px] font-medium uppercase tracking-wide text-[hsl(var(--muted-foreground))]">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- Auth card ---------- */}
        <section className={`mx-auto w-full ${mode === 'signup' ? 'max-w-2xl lg:max-w-none' : 'max-w-md lg:max-w-none'}`}>
          {/* Mobile brand */}
          <div className="mb-6 text-center lg:hidden">
            <div className="mb-3 flex items-center justify-center gap-2.5">
              <BrandMark size={42} />
              <span className="font-heading text-2xl font-bold tracking-tight text-shimmer">Sampada</span>
            </div>
            <p className="text-sm text-[hsl(var(--muted-foreground))]">Your hiring workspace, everywhere.</p>
          </div>

          <div className="glass-strong relative overflow-hidden rounded-3xl p-5 shadow-lg sm:p-7">
            <div className="pointer-events-none absolute -right-16 -top-20 h-44 w-44 rounded-full bg-[hsl(var(--primary)/0.16)] blur-2xl" />
            <div className="pointer-events-none absolute -bottom-20 -left-16 h-44 w-44 rounded-full bg-[hsl(var(--secondary)/0.14)] blur-2xl" />

            <div className="relative">
              <div className="mb-1 flex items-center justify-between gap-3">
                <div>
                  <h2 className="font-heading text-2xl font-bold tracking-tight">
                    {mode === 'login' ? 'Welcome back' : 'Create your account'}
                  </h2>
                  <p className="mt-1 text-sm text-[hsl(var(--muted-foreground))]">
                    {mode === 'login'
                      ? 'Sign in to continue to your dashboard.'
                      : 'Join the AI-powered recruitment platform.'}
                  </p>
                </div>
                <span className="hidden h-10 w-10 place-items-center rounded-xl bg-[hsl(var(--primary)/0.12)] text-[hsl(var(--primary))] sm:grid">
                  <Icon name={mode === 'login' ? 'login' : 'user-plus'} size={19} />
                </span>
              </div>

              {/* Mode toggle */}
              <div className="mt-5 flex rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--muted)/0.55)] p-1">
                {(['login', 'signup'] as AuthMode[]).map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => handleModeChange(item)}
                    className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-sm font-semibold transition-all duration-300 ${
                      mode === item
                        ? 'bg-[hsl(var(--surface))] text-[hsl(var(--foreground))] shadow-soft'
                        : 'text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]'
                    }`}
                  >
                    <Icon name={item === 'login' ? 'login' : 'user-plus'} size={15} />
                    {item === 'login' ? 'Sign in' : 'Sign up'}
                  </button>
                ))}
              </div>

              <form onSubmit={handleSubmit} className="mt-5">
                {/* ========== SIGNUP FORM ========== */}
                {mode === 'signup' && (
                  <div className="space-y-4">
                    {/* Role cards */}
                    <div>
                      <label className="field-label">
                        I am a <span className="text-[hsl(var(--destructive))]">*</span>
                      </label>
                      <div className="grid grid-cols-3 gap-2">
                        {roleCards.map((role) => {
                          const active = selectedRole === role.id
                          return (
                            <button
                              key={role.id}
                              type="button"
                              onClick={() => {
                                setSelectedRole(role.id)
                                setErrors((prev) => ({ ...prev, company: '' }))
                              }}
                              aria-pressed={active}
                              className={`group relative flex flex-col items-center gap-1 rounded-xl border px-2 py-3 text-center transition-all duration-300 ${
                                active
                                  ? 'border-[hsl(var(--primary)/0.5)] bg-[hsl(var(--primary)/0.1)] text-[hsl(var(--primary))] shadow-soft'
                                  : 'border-[hsl(var(--border))] text-[hsl(var(--muted-foreground))] hover:-translate-y-0.5 hover:border-[hsl(var(--primary)/0.3)] hover:text-[hsl(var(--foreground))]'
                              }`}
                            >
                              <span
                                className={`grid h-8 w-8 place-items-center rounded-lg transition-transform duration-300 group-hover:scale-110 ${
                                  active ? 'bg-brand-gradient text-white shadow-md' : 'bg-[hsl(var(--muted))]'
                                }`}
                              >
                                <Icon name={role.icon} size={16} />
                              </span>
                              <span className="text-[13px] font-bold">{role.label}</span>
                              <span className="text-[10px] opacity-70">{role.hint}</span>
                              {active && (
                                <span className="absolute right-1.5 top-1.5 grid h-4 w-4 place-items-center rounded-full bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))]">
                                  <Icon name="check" size={10} strokeWidth={3} />
                                </span>
                              )}
                            </button>
                          )
                        })}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      {/* Full Name */}
                      <div>
                        <label className="field-label" htmlFor="fullName">
                          Full name <span className="text-[hsl(var(--destructive))]">*</span>
                        </label>
                        <div className="relative">
                          <Icon
                            name="user"
                            size={16}
                            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[hsl(var(--muted-foreground))]"
                          />
                          <input
                            id="fullName"
                            type="text"
                            name="fullName"
                            value={formData.fullName}
                            onChange={handleInputChange}
                            placeholder="John Doe"
                            className={`${inputClass('fullName')} pl-10`}
                            required
                          />
                        </div>
                        {errors.fullName && <p className="mt-1 text-xs font-medium text-[hsl(var(--destructive))]">{errors.fullName}</p>}
                      </div>

                      {/* Email */}
                      <div>
                        <label className="field-label" htmlFor="email">
                          Email address <span className="text-[hsl(var(--destructive))]">*</span>
                        </label>
                        <div className="relative">
                          <Icon
                            name="mail"
                            size={16}
                            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[hsl(var(--muted-foreground))]"
                          />
                          <input
                            id="email"
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleInputChange}
                            placeholder="john@example.com"
                            className={`${inputClass('email')} pl-10`}
                            required
                          />
                        </div>
                        {errors.email && <p className="mt-1 text-xs font-medium text-[hsl(var(--destructive))]">{errors.email}</p>}
                      </div>

                      {/* Phone */}
                      <div>
                        <label className="field-label" htmlFor="phone">
                          Phone <span className="text-[10px] font-normal text-[hsl(var(--muted-foreground))]">(optional)</span>
                        </label>
                        <div className="relative">
                          <Icon
                            name="phone"
                            size={16}
                            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[hsl(var(--muted-foreground))]"
                          />
                          <input
                            id="phone"
                            type="tel"
                            name="phone"
                            value={formData.phone}
                            onChange={handleInputChange}
                            placeholder="+1 (555) 123-4567"
                            className={`${inputClass('phone')} pl-10`}
                          />
                        </div>
                        {errors.phone && <p className="mt-1 text-xs font-medium text-[hsl(var(--destructive))]">{errors.phone}</p>}
                      </div>

                      {/* Company - Only for recruiter/client */}
                      {(selectedRole === 'recruiter' || selectedRole === 'client') && (
                        <div>
                          <label className="field-label" htmlFor="company">
                            Company name {selectedRole === 'client' && <span className="text-[hsl(var(--destructive))]">*</span>}
                          </label>
                          <div className="relative">
                            <Icon
                              name="building"
                              size={16}
                              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[hsl(var(--muted-foreground))]"
                            />
                            <input
                              id="company"
                              type="text"
                              name="company"
                              value={formData.company}
                              onChange={handleInputChange}
                              placeholder={selectedRole === 'client' ? 'Enter your company name' : 'Acme Inc.'}
                              className={`${inputClass('company')} pl-10`}
                              required={selectedRole === 'client'}
                            />
                          </div>
                          {errors.company && <p className="mt-1 text-xs font-medium text-[hsl(var(--destructive))]">{errors.company}</p>}
                        </div>
                      )}

                      {/* Password */}
                      <div>
                        <label className="field-label" htmlFor="password">
                          Password <span className="text-[hsl(var(--destructive))]">*</span>
                        </label>
                        <div className="relative">
                          <Icon
                            name="lock"
                            size={16}
                            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[hsl(var(--muted-foreground))]"
                          />
                          <input
                            id="password"
                            type={showPassword ? 'text' : 'password'}
                            name="password"
                            value={formData.password}
                            onChange={handleInputChange}
                            placeholder="••••••••"
                            className={`${inputClass('password')} pl-10 pr-11`}
                            required
                          />
                          {passwordToggle(showPassword, () => setShowPassword((prev) => !prev), showPassword ? 'Hide password' : 'Show password')}
                        </div>
                        {errors.password && <p className="mt-1 text-xs font-medium text-[hsl(var(--destructive))]">{errors.password}</p>}
                      </div>

                      {/* Confirm Password */}
                      <div>
                        <label className="field-label" htmlFor="confirmPassword">
                          Confirm password <span className="text-[hsl(var(--destructive))]">*</span>
                        </label>
                        <div className="relative">
                          <Icon
                            name="shield"
                            size={16}
                            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[hsl(var(--muted-foreground))]"
                          />
                          <input
                            id="confirmPassword"
                            type={showConfirmPassword ? 'text' : 'password'}
                            name="confirmPassword"
                            value={formData.confirmPassword}
                            onChange={handleInputChange}
                            placeholder="••••••••"
                            className={`${inputClass('confirmPassword')} pl-10 pr-11`}
                            required
                          />
                          {passwordToggle(
                            showConfirmPassword,
                            () => setShowConfirmPassword((prev) => !prev),
                            showConfirmPassword ? 'Hide password' : 'Show password'
                          )}
                        </div>
                        {errors.confirmPassword && (
                          <p className="mt-1 text-xs font-medium text-[hsl(var(--destructive))]">{errors.confirmPassword}</p>
                        )}
                      </div>
                    </div>

                    {/* Password strength checklist */}
                    <div className="flex flex-wrap gap-1.5">
                      {passwordChecks.map((check) => (
                        <span
                          key={check.label}
                          className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold transition-colors ${
                            check.ok
                              ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                              : 'border-[hsl(var(--border))] bg-[hsl(var(--muted)/0.5)] text-[hsl(var(--muted-foreground))]'
                          }`}
                        >
                          <Icon name={check.ok ? 'check' : 'minus'} size={10} strokeWidth={3} />
                          {check.label}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* ========== LOGIN FORM ========== */}
                {mode === 'login' && (
                  <div className="space-y-4">
                    <div>
                      <label className="field-label" htmlFor="login-email">
                        Email address
                      </label>
                      <div className="relative">
                        <Icon
                          name="mail"
                          size={16}
                          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[hsl(var(--muted-foreground))]"
                        />
                        <input
                          id="login-email"
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleInputChange}
                          placeholder="john@example.com"
                          className={`${inputClass('email')} pl-10`}
                          required
                        />
                      </div>
                      {errors.email && <p className="mt-1 text-xs font-medium text-[hsl(var(--destructive))]">{errors.email}</p>}
                    </div>

                    <div>
                      <label className="field-label" htmlFor="login-password">
                        Password
                      </label>
                      <div className="relative">
                        <Icon
                          name="lock"
                          size={16}
                          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[hsl(var(--muted-foreground))]"
                        />
                        <input
                          id="login-password"
                          type={showPassword ? 'text' : 'password'}
                          name="password"
                          value={formData.password}
                          onChange={handleInputChange}
                          placeholder="••••••••"
                          className={`${inputClass('password')} pl-10 pr-11`}
                          required
                        />
                        {passwordToggle(showPassword, () => setShowPassword((prev) => !prev), showPassword ? 'Hide password' : 'Show password')}
                      </div>
                      {errors.password && <p className="mt-1 text-xs font-medium text-[hsl(var(--destructive))]">{errors.password}</p>}
                    </div>

                    <div className="flex justify-end">
                      <button
                        type="button"
                        className="text-xs font-semibold text-[hsl(var(--primary))] transition-opacity hover:opacity-75"
                      >
                        Forgot password?
                      </button>
                    </div>
                  </div>
                )}

                {/* Terms Checkbox - Signup only */}
                {mode === 'signup' && (
                  <div className="mt-4 flex items-start gap-2.5">
                    <input
                      type="checkbox"
                      id="terms"
                      className="mt-0.5 h-4 w-4 rounded border-[hsl(var(--border))] text-[hsl(var(--primary))] focus:ring-[hsl(var(--primary))]"
                      required
                    />
                    <label htmlFor="terms" className="text-xs leading-relaxed text-[hsl(var(--muted-foreground))]">
                      I agree to the{' '}
                      <button type="button" className="font-semibold text-[hsl(var(--primary))] hover:underline">
                        Terms
                      </button>{' '}
                      and{' '}
                      <button type="button" className="font-semibold text-[hsl(var(--primary))] hover:underline">
                        Privacy Policy
                      </button>
                    </label>
                  </div>
                )}

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className="btn-primary mt-6 w-full !py-3.5 !text-sm"
                >
                  {isLoading ? (
                    <>
                      <svg className="h-5 w-5 animate-spin" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        />
                      </svg>
                      Processing…
                    </>
                  ) : (
                    <>
                      {mode === 'login' ? 'Sign in' : 'Create account'}
                      <Icon name="arrow-right" size={18} />
                    </>
                  )}
                </button>

                {/* Divider */}
                <div className="relative my-5">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-[hsl(var(--border))]" />
                  </div>
                  <div className="relative flex justify-center">
                    <span className="bg-[hsl(var(--surface))] px-3 text-[11px] font-medium uppercase tracking-wide text-[hsl(var(--muted-foreground))]">
                      Or continue with
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--surface)/0.8)] py-3 text-sm font-semibold text-[hsl(var(--foreground))] transition-all duration-300 hover:-translate-y-0.5 hover:border-[hsl(var(--primary)/0.35)] hover:shadow-soft"
                >
                  <svg className="h-4 w-4" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                  </svg>
                  Continue with Google
                </button>

                <p className="mt-5 text-center text-sm text-[hsl(var(--muted-foreground))]">
                  {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
                  <button
                    type="button"
                    onClick={() => handleModeChange(mode === 'login' ? 'signup' : 'login')}
                    className="font-semibold text-[hsl(var(--primary))] hover:underline"
                  >
                    {mode === 'login' ? 'Sign up' : 'Sign in'}
                  </button>
                </p>
              </form>
            </div>
          </div>

          <p className="mt-5 flex items-center justify-center gap-1.5 text-[11px] font-medium text-[hsl(var(--muted-foreground))]">
            <Icon name="shield" size={12} />
            Protected by NDA-aware, tenant-scoped access controls
          </p>
        </section>
      </main>
    </div>
  )
}
