import { useState } from 'react'
import { Link } from 'react-router-dom'
import { BrandMark, Icon, ThemeMenu, type IconName } from '../components/ui'

const navLinks = [
  { label: 'Platform', href: '#platform' },
  { label: 'How it works', href: '#how-it-works' },
  { label: 'For everyone', href: '#roles' },
  { label: 'Why Sampada', href: '#why' },
]

const features: { icon: IconName; title: string; copy: string; tone: string }[] = [
  {
    icon: 'target',
    title: 'AI-assisted matching',
    copy: 'Rank every applicant on skills, experience and intent — not just keywords.',
    tone: 'from-emerald-500/15 to-teal-500/10 text-emerald-600 dark:text-emerald-300',
  },
  {
    icon: 'users',
    title: 'One shared pipeline',
    copy: 'Recruiters, clients and candidates finally see the same source of truth.',
    tone: 'from-blue-500/15 to-cyan-500/10 text-blue-600 dark:text-blue-300',
  },
  {
    icon: 'shield',
    title: 'NDA-first workflows',
    copy: 'Document gates and tenant-scoped access keep every engagement compliant.',
    tone: 'from-violet-500/15 to-fuchsia-500/10 text-violet-600 dark:text-violet-300',
  },
  {
    icon: 'file-text',
    title: 'Built-in CV builder',
    copy: 'Candidates craft a polished, match-ready profile in minutes.',
    tone: 'from-amber-500/15 to-orange-500/10 text-amber-600 dark:text-amber-300',
  },
  {
    icon: 'calendar',
    title: 'Interview coordination',
    copy: 'Scheduling, reminders and feedback loops without the email ping-pong.',
    tone: 'from-rose-500/15 to-pink-500/10 text-rose-600 dark:text-rose-300',
  },
  {
    icon: 'activity',
    title: 'Live analytics',
    copy: 'Time-to-fill, conversion and pipeline health, updated in real time.',
    tone: 'from-indigo-500/15 to-purple-500/10 text-indigo-600 dark:text-indigo-300',
  },
]

const roles: { id: string; title: string; copy: string; icon: IconName; bullets: string[]; tone: string }[] = [
  {
    id: 'candidate',
    title: 'Candidates',
    copy: 'Find roles that actually fit, and keep every application moving.',
    icon: 'user',
    bullets: ['AI-matched job feed', 'Professional CV builder', 'Interview & task tracking'],
    tone: 'from-blue-500 to-cyan-500',
  },
  {
    id: 'recruiter',
    title: 'Recruiters',
    copy: 'Screen faster, coordinate clients and never lose a candidate in the noise.',
    icon: 'briefcase',
    bullets: ['AI shortlisting', 'Client-linked job posts', 'Automation & batch tools'],
    tone: 'from-emerald-500 to-teal-500',
  },
  {
    id: 'client',
    title: 'Clients',
    copy: 'See the real pipeline, review shortlists and approve with confidence.',
    icon: 'building',
    bullets: ['Live recruiter monitoring', 'Shortlist review', 'NDA & document approvals'],
    tone: 'from-violet-500 to-fuchsia-500',
  },
]

const steps: { icon: IconName; title: string; copy: string }[] = [
  { icon: 'plus', title: 'Create & publish', copy: 'Define the role and publish it to the right talent pool.' },
  { icon: 'sparkles', title: 'Match & screen', copy: 'Sampada ranks applicants against the role in seconds.' },
  { icon: 'users', title: 'Review together', copy: 'Clients and recruiters collaborate on one shortlist.' },
  { icon: 'award', title: 'Interview & hire', copy: 'Schedule, collect feedback and send the offer.' },
]

export default function LandingPage() {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <div className="relative min-h-screen overflow-x-hidden text-[hsl(var(--foreground))]">
      {/* Ambient background */}
      <div className="pointer-events-none fixed inset-0 -z-10 bg-page-mesh" aria-hidden="true" />
      <div
        className="pointer-events-none fixed inset-0 -z-10 bg-grid opacity-[0.18] [mask-image:radial-gradient(75%_60%_at_50%_0%,#000_10%,transparent_75%)]"
        aria-hidden="true"
      />

      {/* ================= NAV ================= */}
      <header className="sticky top-0 z-50 border-b border-[hsl(var(--border)/0.7)] bg-[hsl(var(--surface)/0.78)] backdrop-blur-2xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <Link to="/welcome" className="flex items-center gap-2.5">
            <BrandMark size={38} />
            <span className="font-heading text-lg font-bold tracking-tight text-shimmer sm:text-xl">Sampada</span>
          </Link>

          <nav className="hidden items-center gap-1 lg:flex">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="rounded-lg px-3 py-2 text-[13px] font-semibold text-[hsl(var(--muted-foreground))] transition-colors hover:bg-[hsl(var(--muted)/0.8)] hover:text-[hsl(var(--foreground))]"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-1.5">
            <ThemeMenu compact />
            <Link
              to="/auth?mode=login"
              className="hidden rounded-lg px-3 py-2 text-[13px] font-semibold text-[hsl(var(--foreground))] transition-colors hover:bg-[hsl(var(--muted))] sm:block"
            >
              Sign in
            </Link>
            <Link to="/auth?mode=signup" className="btn-primary hidden h-9 !px-4 !text-[13px] sm:inline-flex">
              Get started
              <Icon name="arrow-right" size={14} />
            </Link>
            <button
              onClick={() => setMobileOpen((prev) => !prev)}
              className="grid h-9 w-9 place-items-center rounded-lg border border-[hsl(var(--border))] text-[hsl(var(--foreground))] lg:hidden"
              aria-label="Toggle menu"
              aria-expanded={mobileOpen}
            >
              <Icon name={mobileOpen ? 'x' : 'menu'} size={18} />
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="border-t border-[hsl(var(--border))] bg-[hsl(var(--surface))] px-4 py-3 lg:hidden">
            <div className="grid gap-1">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-sm font-semibold text-[hsl(var(--foreground))] hover:bg-[hsl(var(--muted))]"
                >
                  {link.label}
                </a>
              ))}
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <Link to="/auth?mode=login" className="btn-outline !text-xs">
                Sign in
              </Link>
              <Link to="/auth?mode=signup" className="btn-primary !text-xs">
                Get started
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* ================= HERO ================= */}
      <section className="relative overflow-hidden px-4 pb-16 pt-14 sm:px-6 sm:pt-20 lg:px-8 lg:pb-24">
        {/* Floating glyphs */}
        <div className="pointer-events-none absolute inset-0 hidden lg:block" aria-hidden="true">
          {[
            { icon: 'sparkles' as IconName, top: '12%', left: '4%', size: 44, delay: '0s' },
            { icon: 'target' as IconName, top: '26%', right: '6%', size: 40, delay: '1.4s' },
            { icon: 'users' as IconName, bottom: '18%', left: '7%', size: 36, delay: '2.2s' },
            { icon: 'shield' as IconName, bottom: '12%', right: '10%', size: 42, delay: '0.8s' },
          ].map((item) => (
            <span
              key={item.icon}
              className="float-icon"
              style={{
                top: item.top,
                left: item.left,
                right: item.right,
                bottom: item.bottom,
                width: item.size,
                height: item.size,
                animationDelay: item.delay,
              }}
            >
              <Icon name={item.icon} size={Math.round(item.size * 0.45)} />
            </span>
          ))}
        </div>

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[1.02fr_1fr] lg:gap-16">
          <div className="text-center lg:text-left">
            <span className="inline-flex items-center gap-2 rounded-full border border-[hsl(var(--primary)/0.28)] bg-[hsl(var(--primary)/0.08)] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[hsl(var(--primary))]">
              <span className="h-1.5 w-1.5 rounded-full bg-[hsl(var(--primary))] animate-pulse" />
              AI-powered recruitment, end to end
            </span>

            <h1 className="mt-6 font-heading text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl xl:text-6xl">
              Hiring that feels{' '}
              <span className="text-gradient">effortless</span>
              <br className="hidden sm:block" /> for everyone involved.
            </h1>

            <p className="mx-auto mt-5 max-w-xl text-[15px] leading-relaxed text-[hsl(var(--muted-foreground))] sm:text-base lg:mx-0">
              Sampada is the shared HR workspace for recruiters, clients and candidates — matching the right people
              to the right roles with clarity, speed and trust.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center lg:justify-start">
              <Link to="/auth?mode=signup" className="btn-primary !h-12 !px-6 !text-sm">
                Start free
                <Icon name="arrow-right" size={17} />
              </Link>
              <Link to="/auth?mode=login" className="btn-outline !h-12 !px-6 !text-sm">
                <Icon name="login" size={16} />
                Sign in to your portal
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[11px] font-semibold text-[hsl(var(--muted-foreground))] lg:justify-start">
              <span className="inline-flex items-center gap-1.5">
                <Icon name="check-circle" size={13} className="text-emerald-500" />
                No credit card required
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Icon name="check-circle" size={13} className="text-emerald-500" />
                NDA-aware by default
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Icon name="check-circle" size={13} className="text-emerald-500" />
                Setup in minutes
              </span>
            </div>
          </div>

          {/* Product preview */}
          <div className="relative mx-auto w-full max-w-lg lg:max-w-none">
            <div className="absolute -inset-4 rounded-[2rem] bg-brand-soft blur-2xl" aria-hidden="true" />
            <div className="relative overflow-hidden rounded-3xl border border-[hsl(var(--border))] bg-[hsl(var(--card)/0.92)] p-4 shadow-lg backdrop-blur-xl sm:p-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-gradient text-white shadow-md">
                    <Icon name="sparkles" size={17} />
                  </span>
                  <div>
                    <p className="text-[13px] font-bold">AI match feed</p>
                    <p className="text-[10px] text-[hsl(var(--muted-foreground))]">Updated just now</p>
                  </div>
                </div>
                <span className="badge badge-success">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Live
                </span>
              </div>

              <div className="mt-4 space-y-2.5">
                {[
                  { name: 'Priya Sharma', role: 'Full-stack Engineer', score: 94, tone: 'from-blue-500 to-cyan-500', tags: ['React', 'Node', 'AWS'] },
                  { name: 'Rahul Verma', role: 'Data Scientist', score: 88, tone: 'from-violet-500 to-fuchsia-500', tags: ['Python', 'ML', 'SQL'] },
                  { name: 'Anita Desai', role: 'Product Designer', score: 83, tone: 'from-amber-500 to-orange-500', tags: ['Figma', 'UX', 'Systems'] },
                ].map((candidate) => (
                  <div
                    key={candidate.name}
                    className="group flex items-center gap-3 rounded-xl border border-[hsl(var(--border)/0.7)] bg-[hsl(var(--surface)/0.7)] p-2.5 transition-all duration-300 hover:-translate-y-0.5 hover:border-[hsl(var(--primary)/0.3)] hover:shadow-soft"
                  >
                    <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br ${candidate.tone} text-xs font-bold text-white`}>
                      {candidate.name.charAt(0)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-semibold">{candidate.name}</p>
                      <p className="truncate text-[10px] text-[hsl(var(--muted-foreground))]">{candidate.role}</p>
                      <div className="mt-1 flex gap-1">
                        {candidate.tags.map((tag) => (
                          <span key={tag} className="rounded bg-[hsl(var(--muted))] px-1.5 py-0.5 text-[9px] font-medium text-[hsl(var(--muted-foreground))]">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-sm font-bold text-[hsl(var(--primary))]">{candidate.score}%</p>
                      <p className="text-[9px] uppercase tracking-wide text-[hsl(var(--muted-foreground))]">match</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2">
                {[
                  { label: 'Shortlisted', value: '18' },
                  { label: 'Interviews', value: '07' },
                  { label: 'Offers', value: '03' },
                ].map((stat) => (
                  <div key={stat.label} className="rounded-xl border border-[hsl(var(--border)/0.7)] bg-[hsl(var(--muted)/0.4)] px-2.5 py-2">
                    <p className="font-heading text-lg font-bold">{stat.value}</p>
                    <p className="text-[9px] uppercase tracking-wide text-[hsl(var(--muted-foreground))]">{stat.label}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Floating badge */}
            <div className="absolute -bottom-5 -left-3 flex items-center gap-2 rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--surface)/0.95)] px-3 py-2 shadow-lg backdrop-blur sm:-left-6">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                <Icon name="check-circle" size={17} />
              </span>
              <div>
                <p className="text-[11px] font-bold">Offer accepted</p>
                <p className="text-[9px] text-[hsl(var(--muted-foreground))]">2 days faster</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= ROLES ================= */}
      <section id="roles" className="relative px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[hsl(var(--primary))]">Built for everyone</p>
            <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight sm:text-4xl">
              One platform, <span className="text-gradient">three perspectives</span>
            </h2>
            <p className="mt-3 text-sm text-[hsl(var(--muted-foreground))] sm:text-base">
              Each portal is purpose-built — and they all stay perfectly in sync.
            </p>
          </div>

          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {roles.map((role) => (
              <div
                key={role.id}
                className="group relative overflow-hidden rounded-3xl border border-[hsl(var(--border))] bg-[hsl(var(--card)/0.9)] p-6 shadow-sm transition-all duration-500 hover:-translate-y-1.5 hover:border-[hsl(var(--primary)/0.3)] hover:shadow-lg"
              >
                <div className={`absolute -right-16 -top-16 h-40 w-40 rounded-full bg-gradient-to-br ${role.tone} opacity-15 blur-2xl transition-opacity duration-500 group-hover:opacity-30`} />
                <span className={`relative grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br ${role.tone} text-white shadow-md transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-3`}>
                  <Icon name={role.icon} size={22} />
                </span>
                <h3 className="mt-4 font-heading text-xl font-bold">{role.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[hsl(var(--muted-foreground))]">{role.copy}</p>
                <ul className="mt-4 space-y-2">
                  {role.bullets.map((bullet) => (
                    <li key={bullet} className="flex items-center gap-2 text-[13px] text-[hsl(var(--foreground)/0.85)]">
                      <Icon name="check" size={14} className="text-[hsl(var(--primary))]" strokeWidth={2.6} />
                      {bullet}
                    </li>
                  ))}
                </ul>
                <Link
                  to={`/auth?mode=signup&role=${role.id}`}
                  className="mt-5 inline-flex items-center gap-1.5 text-[13px] font-bold text-[hsl(var(--primary))] transition-all hover:gap-2.5"
                >
                  Join as {role.title.toLowerCase()}
                  <Icon name="arrow-right" size={14} />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= FEATURES ================= */}
      <section id="platform" className="relative border-y border-[hsl(var(--border)/0.7)] bg-[hsl(var(--surface)/0.5)] px-4 py-16 backdrop-blur-sm sm:px-6 lg:px-8 lg:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[hsl(var(--primary))]">The platform</p>
            <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight sm:text-4xl">
              Everything you need to <span className="text-gradient">hire well</span>
            </h2>
            <p className="mt-3 text-sm text-[hsl(var(--muted-foreground))] sm:text-base">
              Thoughtful tooling for sourcing, screening, compliance and collaboration.
            </p>
          </div>

          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <div
                key={feature.title}
                className={`group relative overflow-hidden rounded-2xl border border-[hsl(var(--border))] bg-gradient-to-br p-5 transition-all duration-400 hover:-translate-y-1 hover:shadow-soft ${feature.tone}`}
              >
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-[hsl(var(--surface)/0.8)] shadow-sm transition-transform duration-400 group-hover:scale-110 group-hover:rotate-3">
                  <Icon name={feature.icon} size={20} />
                </span>
                <h3 className="mt-4 font-heading text-base font-bold text-[hsl(var(--foreground))]">{feature.title}</h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-[hsl(var(--muted-foreground))]">{feature.copy}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= HOW IT WORKS ================= */}
      <section id="how-it-works" className="relative px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[hsl(var(--primary))]">How it works</p>
            <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight sm:text-4xl">
              From post to offer in <span className="text-gradient">four steps</span>
            </h2>
          </div>

          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, index) => (
              <div key={step.title} className="relative">
                {index < steps.length - 1 && (
                  <span className="absolute left-full top-9 hidden h-px w-full bg-gradient-to-r from-[hsl(var(--primary)/0.4)] to-transparent lg:block" aria-hidden="true" />
                )}
                <div className="group h-full rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--card)/0.85)] p-5 transition-all duration-400 hover:-translate-y-1 hover:border-[hsl(var(--primary)/0.3)] hover:shadow-soft">
                  <div className="flex items-center justify-between">
                    <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-soft text-[hsl(var(--primary))] transition-transform duration-400 group-hover:scale-110">
                      <Icon name={step.icon} size={18} />
                    </span>
                    <span className="font-heading text-2xl font-bold text-[hsl(var(--border))]">0{index + 1}</span>
                  </div>
                  <h3 className="mt-3 text-sm font-bold">{step.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-[hsl(var(--muted-foreground))]">{step.copy}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= WHY / STATS ================= */}
      <section id="why" className="relative px-4 pb-16 sm:px-6 lg:px-8 lg:pb-24">
        <div className="mx-auto max-w-7xl overflow-hidden rounded-3xl border border-[hsl(var(--border))] bg-[hsl(var(--card)/0.9)] shadow-sm">
          <div className="grid lg:grid-cols-[1.1fr_1fr]">
            <div className="relative p-7 sm:p-10">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[hsl(var(--primary))]">Why Sampada</p>
              <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight">
                Less busywork.
                <br />
                <span className="text-gradient">Better hiring decisions.</span>
              </h2>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-[hsl(var(--muted-foreground))]">
                Sampada removes the friction between the people who hire and the people who want to be hired — with
                transparent signals at every step.
              </p>

              <div className="mt-7 grid grid-cols-3 gap-3">
                {[
                  { value: '10K+', label: 'Talent profiles' },
                  { value: '95%', label: 'Match accuracy' },
                  { value: '50%', label: 'Time saved' },
                ].map((stat) => (
                  <div key={stat.label} className="rounded-xl border border-[hsl(var(--border)/0.8)] bg-[hsl(var(--muted)/0.35)] p-3">
                    <p className="font-heading text-2xl font-bold text-gradient">{stat.value}</p>
                    <p className="mt-0.5 text-[10px] font-medium uppercase tracking-wide text-[hsl(var(--muted-foreground))]">{stat.label}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative grid grid-cols-2 gap-3 border-t border-[hsl(var(--border))] p-6 sm:p-8 lg:border-l lg:border-t-0">
              {[
                { icon: 'shield' as IconName, title: 'Secure by design', copy: 'Tenant-scoped access and audit trails.' },
                { icon: 'zap' as IconName, title: 'Fast by default', copy: 'AI screening in seconds, not days.' },
                { icon: 'handshake' as IconName, title: 'Shared truth', copy: 'Clients and recruiters in one place.' },
                { icon: 'heart' as IconName, title: 'Human-centred', copy: 'Candidates treated with respect.' },
              ].map((item) => (
                <div key={item.title} className="rounded-2xl border border-[hsl(var(--border)/0.7)] bg-[hsl(var(--surface)/0.6)] p-4 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-soft">
                  <span className="grid h-9 w-9 place-items-center rounded-lg bg-[hsl(var(--primary)/0.12)] text-[hsl(var(--primary))]">
                    <Icon name={item.icon} size={17} />
                  </span>
                  <h3 className="mt-3 text-[13px] font-bold">{item.title}</h3>
                  <p className="mt-1 text-[11px] leading-relaxed text-[hsl(var(--muted-foreground))]">{item.copy}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ================= CTA ================= */}
      <section className="relative px-4 pb-20 sm:px-6 lg:px-8">
        <div className="relative mx-auto max-w-4xl overflow-hidden rounded-3xl border border-[hsl(var(--primary)/0.25)] bg-brand-soft p-8 text-center sm:p-12">
          <div className="pointer-events-none absolute -left-20 -top-20 h-56 w-56 rounded-full bg-[hsl(var(--primary)/0.2)] blur-3xl" aria-hidden="true" />
          <div className="pointer-events-none absolute -bottom-20 -right-20 h-56 w-56 rounded-full bg-[hsl(var(--secondary)/0.2)] blur-3xl" aria-hidden="true" />
          <div className="relative">
            <span className="inline-grid h-12 w-12 place-items-center rounded-2xl bg-brand-gradient text-white shadow-lg">
              <Icon name="rocket" size={22} />
            </span>
            <h2 className="mt-5 font-heading text-3xl font-bold tracking-tight sm:text-4xl">
              Ready to transform your hiring?
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-sm text-[hsl(var(--muted-foreground))] sm:text-base">
              Join the teams and candidates already hiring smarter with Sampada.
            </p>
            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
              <Link to="/auth?mode=signup" className="btn-primary !h-12 !px-6">
                Create your account
                <Icon name="arrow-right" size={16} />
              </Link>
              <Link to="/auth?mode=login" className="btn-outline !h-12 !px-6">
                Sign in
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ================= FOOTER ================= */}
      <footer className="border-t border-[hsl(var(--border))] px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-8 md:grid-cols-4">
            <div>
              <div className="flex items-center gap-2.5">
                <BrandMark size={34} />
                <span className="font-heading text-lg font-bold tracking-tight">Sampada</span>
              </div>
              <p className="mt-3 max-w-xs text-xs leading-relaxed text-[hsl(var(--muted-foreground))]">
                AI-assisted HR, talent and hiring — one shared workspace for recruiters, clients and candidates.
              </p>
            </div>
            {[
              { title: 'Product', links: [['Platform', '#platform'], ['How it works', '#how-it-works'], ['For everyone', '#roles']] },
              { title: 'Portals', links: [['Candidate sign in', '/auth?mode=login'], ['Recruiter sign in', '/auth?mode=login'], ['Client sign in', '/auth?mode=login']] },
              { title: 'Company', links: [['Why Sampada', '#why'], ['Contact', '#'], ['Privacy', '#']] },
            ].map((group) => (
              <div key={group.title}>
                <h4 className="text-xs font-bold uppercase tracking-[0.14em] text-[hsl(var(--foreground))]">{group.title}</h4>
                <ul className="mt-3 space-y-2">
                  {group.links.map(([label, href]) => (
                    <li key={label}>
                      {href.startsWith('#') ? (
                        <a href={href} className="text-xs text-[hsl(var(--muted-foreground))] transition-colors hover:text-[hsl(var(--primary))]">
                          {label}
                        </a>
                      ) : (
                        <Link to={href} className="text-xs text-[hsl(var(--muted-foreground))] transition-colors hover:text-[hsl(var(--primary))]">
                          {label}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-[hsl(var(--border))] pt-6 sm:flex-row">
            <p className="text-[11px] text-[hsl(var(--muted-foreground))]">© {new Date().getFullYear()} Sampada by BHIV. All rights reserved.</p>
            <div className="flex items-center gap-4 text-[11px] font-semibold text-[hsl(var(--muted-foreground))]">
              <Link to="/auth?mode=login" className="hover:text-[hsl(var(--primary))]">Sign in</Link>
              <Link to="/auth?mode=signup" className="hover:text-[hsl(var(--primary))]">Get started</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
