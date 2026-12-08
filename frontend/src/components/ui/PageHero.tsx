import type { ReactNode } from 'react'
import { Icon, type IconName } from './icons'

interface PageHeroProps {
  eyebrow?: string
  title: ReactNode
  subtitle?: ReactNode
  icon?: IconName
  actions?: ReactNode
  /** Small pill row under the subtitle (e.g. live counters). */
  meta?: ReactNode
  className?: string
}

/**
 * Shared page-level hero band used by every portal so headers feel consistent.
 */
export default function PageHero({
  eyebrow,
  title,
  subtitle,
  icon = 'sparkles',
  actions,
  meta,
  className = '',
}: PageHeroProps) {
  return (
    <section className={`page-hero animate-fade-in-up ${className}`}>
      <div className="relative z-[1] flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex min-w-0 items-start gap-4">
          <span className="icon-tile h-12 w-12 rounded-2xl sm:h-14 sm:w-14">
            <Icon name={icon} size={24} strokeWidth={1.7} />
          </span>
          <div className="min-w-0">
            {eyebrow && (
              <p className="mb-1.5 inline-flex items-center gap-1.5 rounded-full border border-[hsl(var(--primary)/0.25)] bg-[hsl(var(--primary)/0.08)] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[hsl(var(--primary))]">
                <span className="h-1.5 w-1.5 rounded-full bg-[hsl(var(--primary))] animate-pulse" />
                {eyebrow}
              </p>
            )}
            <h1 className="font-heading text-2xl font-bold tracking-tight text-[hsl(var(--foreground))] sm:text-3xl">
              {title}
            </h1>
            {subtitle && (
              <p className="mt-1.5 max-w-2xl text-sm text-[hsl(var(--muted-foreground))] sm:text-[15px]">
                {subtitle}
              </p>
            )}
            {meta && <div className="mt-3 flex flex-wrap items-center gap-2">{meta}</div>}
          </div>
        </div>

        {actions && (
          <div className="flex flex-wrap items-center gap-2 sm:gap-3 lg:shrink-0">{actions}</div>
        )}
      </div>
    </section>
  )
}
