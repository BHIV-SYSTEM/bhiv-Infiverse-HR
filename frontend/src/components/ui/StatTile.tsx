import type { ReactNode } from 'react'
import { Icon, type IconName } from './icons'

interface StatTileProps {
  label: string
  value: ReactNode
  icon: IconName
  hint?: string
  trend?: { value: string | number; positive?: boolean; label?: string }
  /** Gradient accent for the icon chip. */
  tone?: 'primary' | 'secondary' | 'accent' | 'success' | 'info' | 'danger'
  loading?: boolean
}

const tones: Record<NonNullable<StatTileProps['tone']>, string> = {
  primary: 'linear-gradient(135deg, hsl(var(--primary)), hsl(var(--secondary)))',
  secondary: 'linear-gradient(135deg, hsl(var(--secondary)), hsl(var(--primary)))',
  accent: 'linear-gradient(135deg, hsl(var(--accent)), hsl(var(--secondary)))',
  success: 'linear-gradient(135deg, hsl(var(--success)), hsl(var(--primary)))',
  info: 'linear-gradient(135deg, hsl(var(--info)), hsl(var(--secondary)))',
  danger: 'linear-gradient(135deg, hsl(var(--destructive)), hsl(var(--accent)))',
}

export default function StatTile({ label, value, icon, hint, trend, tone = 'primary', loading }: StatTileProps) {
  return (
    <div className="stat-tile group">
      <div className="relative z-[1] flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-[11px] font-bold uppercase tracking-[0.1em] text-[hsl(var(--muted-foreground))]">
            {label}
          </p>
          <p className="mt-1.5 font-heading text-2xl font-bold tabular-nums text-[hsl(var(--foreground))] sm:text-3xl">
            {loading ? <span className="inline-block h-7 w-12 animate-pulse rounded-md bg-[hsl(var(--muted))]" /> : value}
          </p>
        </div>
        <span
          className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-white shadow-md transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:scale-110"
          style={{ backgroundImage: tones[tone] }}
        >
          <Icon name={icon} size={19} strokeWidth={1.8} />
        </span>
      </div>

      <div className="relative z-[1] mt-3 flex items-center gap-2 text-[11px]">
        {trend && (
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-bold ${
              trend.positive === false
                ? 'bg-red-500/10 text-red-600 dark:text-red-400'
                : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
            }`}
          >
            <Icon name={trend.positive === false ? 'trending-down' : 'trending-up'} size={12} strokeWidth={2.2} />
            {trend.value}
          </span>
        )}
        {(trend?.label || hint) && (
          <span className="truncate text-[hsl(var(--muted-foreground))]">{trend?.label || hint}</span>
        )}
      </div>
    </div>
  )
}
