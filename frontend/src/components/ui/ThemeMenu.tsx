import { useEffect, useRef, useState } from 'react'
import { ACCENT_THEMES, useTheme, type ThemeMode } from '../../context/ThemeContext'
import { Icon } from './icons'

const modes: { id: ThemeMode; label: string; icon: 'sun' | 'moon' | 'monitor' }[] = [
  { id: 'light', label: 'Light', icon: 'sun' },
  { id: 'dark', label: 'Dark', icon: 'moon' },
  { id: 'system', label: 'System', icon: 'monitor' },
]

/**
 * Theme control: appearance (light / dark / system) + brand accent presets.
 */
export default function ThemeMenu({ compact = false }: { compact?: boolean }) {
  const { mode, accent, setMode, setAccent, theme } = useTheme()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!open) return
    const onClickOutside = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) setOpen(false)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onClickOutside)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onClickOutside)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="true"
        aria-expanded={open}
        title="Appearance & theme"
        className="group relative flex h-10 w-10 items-center justify-center rounded-xl border border-transparent text-[hsl(var(--muted-foreground))] transition-all duration-300 hover:-translate-y-0.5 hover:border-[hsl(var(--border))] hover:bg-[hsl(var(--surface))] hover:text-[hsl(var(--primary))] hover:shadow-soft"
      >
        <Icon
          name={theme === 'dark' ? 'moon' : 'sun'}
          size={19}
          className="transition-transform duration-500 group-hover:rotate-45"
        />
        <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[hsl(var(--surface))]" style={{ backgroundImage: ACCENT_THEMES.find((t) => t.id === accent)?.swatch }} />
      </button>

      {open && (
        <div className="absolute right-0 z-[70] mt-2 w-64 origin-top-right animate-scale-in rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--popover))] p-3 shadow-lg">
          <p className="px-2 pb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-[hsl(var(--muted-foreground))]">
            Appearance
          </p>
          <div className="grid grid-cols-3 gap-1.5">
            {modes.map((item) => {
              const active = mode === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setMode(item.id)}
                  className={`flex flex-col items-center gap-1 rounded-xl border px-2 py-2.5 text-[11px] font-semibold transition-all ${
                    active
                      ? 'border-[hsl(var(--primary)/0.45)] bg-[hsl(var(--primary)/0.1)] text-[hsl(var(--primary))]'
                      : 'border-[hsl(var(--border))] text-[hsl(var(--muted-foreground))] hover:border-[hsl(var(--primary)/0.3)] hover:text-[hsl(var(--foreground))]'
                  }`}
                >
                  <Icon name={item.icon} size={17} />
                  {item.label}
                </button>
              )
            })}
          </div>

          <div className="my-3 h-px bg-[hsl(var(--border))]" />

          <p className="px-2 pb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-[hsl(var(--muted-foreground))]">
            Accent
          </p>
          <div className="flex items-center justify-between gap-1 px-1">
            {ACCENT_THEMES.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setAccent(item.id)}
                title={item.label}
                aria-label={`${item.label} accent`}
                aria-pressed={accent === item.id}
                className={`relative h-8 w-8 rounded-full transition-all duration-300 hover:scale-110 ${
                  accent === item.id ? 'ring-2 ring-offset-2 ring-offset-[hsl(var(--popover))]' : ''
                }`}
                style={{ backgroundImage: item.swatch, boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.35)' }}
              >
                {accent === item.id && (
                  <span className="absolute inset-0 grid place-items-center text-white drop-shadow">
                    <Icon name="check" size={14} strokeWidth={3} />
                  </span>
                )}
              </button>
            ))}
          </div>

          {!compact && (
            <p className="mt-3 rounded-lg bg-[hsl(var(--muted)/0.7)] px-2.5 py-2 text-[11px] leading-relaxed text-[hsl(var(--muted-foreground))]">
              Your choice is saved on this device and applies to every Sampada portal.
            </p>
          )}
        </div>
      )}
    </div>
  )
}
