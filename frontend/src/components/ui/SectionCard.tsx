import type { ReactNode } from 'react'
import { Icon, type IconName } from './icons'

interface SectionCardProps {
  title?: ReactNode
  subtitle?: ReactNode
  icon?: IconName
  action?: ReactNode
  children: ReactNode
  className?: string
  /** Remove inner padding (e.g. for tables that manage their own). */
  flush?: boolean
}

/**
 * Consistent content panel with an optional icon header and trailing action.
 */
export default function SectionCard({
  title,
  subtitle,
  icon,
  action,
  children,
  className = '',
  flush = false,
}: SectionCardProps) {
  return (
    <section className={`card ${className}`}>
      {(title || action) && (
        <header className="relative z-[1] mb-4 flex flex-wrap items-start justify-between gap-3 sm:mb-5">
          <div className="flex min-w-0 items-center gap-3">
            {icon && (
              <span className="icon-tile-soft h-9 w-9 rounded-lg">
                <Icon name={icon} size={17} strokeWidth={1.9} />
              </span>
            )}
            <div className="min-w-0">
              {title && (
                <h2 className="truncate font-heading text-base font-bold text-[hsl(var(--foreground))] sm:text-lg">
                  {title}
                </h2>
              )}
              {subtitle && (
                <p className="mt-0.5 truncate text-xs text-[hsl(var(--muted-foreground))] sm:text-[13px]">{subtitle}</p>
              )}
            </div>
          </div>
          {action && <div className="flex shrink-0 flex-wrap items-center gap-2">{action}</div>}
        </header>
      )}
      <div className={`relative z-[1] ${flush ? '' : ''}`}>{children}</div>
    </section>
  )
}
