import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

export type Theme = 'light' | 'dark'
export type ThemeMode = 'light' | 'dark' | 'system'
export type AccentTheme = 'emerald' | 'violet' | 'ocean' | 'sunset' | 'rose'

export const ACCENT_THEMES: { id: AccentTheme; label: string; swatch: string }[] = [
  { id: 'emerald', label: 'Emerald', swatch: 'linear-gradient(135deg,#10b981,#8b5cf6)' },
  { id: 'violet', label: 'Violet', swatch: 'linear-gradient(135deg,#8b5cf6,#06b6d4)' },
  { id: 'ocean', label: 'Ocean', swatch: 'linear-gradient(135deg,#0ea5e9,#14b8a6)' },
  { id: 'sunset', label: 'Sunset', swatch: 'linear-gradient(135deg,#f97316,#ec4899)' },
  { id: 'rose', label: 'Rose', swatch: 'linear-gradient(135deg,#f43f5e,#a855f7)' },
]

interface ThemeContextType {
  /** Resolved appearance (never 'system'). Kept for backward compatibility. */
  theme: Theme
  /** Raw preference, may be 'system'. */
  mode: ThemeMode
  accent: AccentTheme
  toggleTheme: () => void
  setMode: (mode: ThemeMode) => void
  setAccent: (accent: AccentTheme) => void
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined)

const MODE_KEY = 'bhiv-theme'
const ACCENT_KEY = 'bhiv-accent'

function readStoredMode(): ThemeMode {
  try {
    const saved = localStorage.getItem(MODE_KEY)
    if (saved === 'light' || saved === 'dark' || saved === 'system') return saved
  } catch {
    /* storage may be unavailable (private mode) */
  }
  return 'light'
}

function readStoredAccent(): AccentTheme {
  try {
    const saved = localStorage.getItem(ACCENT_KEY)
    if (ACCENT_THEMES.some((t) => t.id === saved)) return saved as AccentTheme
  } catch {
    /* noop */
  }
  return 'emerald'
}

function resolveTheme(mode: ThemeMode): Theme {
  if (mode === 'system') {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
    }
    return 'light'
  }
  return mode
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>(readStoredMode)
  const [accent, setAccentState] = useState<AccentTheme>(readStoredAccent)
  const [systemTheme, setSystemTheme] = useState<Theme>(() =>
    typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  )

  const theme: Theme = mode === 'system' ? systemTheme : mode

  // Track OS preference so "System" stays live.
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = (event: MediaQueryListEvent) => setSystemTheme(event.matches ? 'dark' : 'light')
    setSystemTheme(mq.matches ? 'dark' : 'light')
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  // Reflect the resolved theme + accent onto <html>.
  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', theme === 'dark')
    root.style.colorScheme = theme
    try {
      localStorage.setItem(MODE_KEY, mode)
    } catch {
      /* noop */
    }
  }, [theme, mode])

  useEffect(() => {
    const root = document.documentElement
    root.dataset.accent = accent
    try {
      localStorage.setItem(ACCENT_KEY, accent)
    } catch {
      /* noop */
    }
  }, [accent])

  const value = useMemo<ThemeContextType>(
    () => ({
      theme,
      mode,
      accent,
      toggleTheme: () => setModeState((prev) => (resolveTheme(prev) === 'dark' ? 'light' : 'dark')),
      setMode: setModeState,
      setAccent: setAccentState,
    }),
    [theme, mode, accent]
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme() {
  const context = useContext(ThemeContext)
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider')
  }
  return context
}
