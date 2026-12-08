import { Icon, type IconName } from './icons'

type Variant = 'candidate' | 'recruiter' | 'client' | 'admin' | 'auth' | 'splash' | 'neutral'

interface FloatingIconsProps {
  variant?: Variant
  /** Number of icons to render. */
  count?: number
  className?: string
  /** Show on small screens too (defaults to md+). */
  alwaysVisible?: boolean
}

const glyphsByVariant: Record<Variant, IconName[]> = {
  candidate: ['search', 'briefcase', 'file-text', 'graduation-cap', 'star', 'message', 'target', 'sparkles', 'calendar', 'heart'],
  recruiter: ['users', 'user-check', 'clipboard', 'trending-up', 'zap', 'shield', 'pie-chart', 'filter', 'award', 'handshake'],
  client: ['building', 'handshake', 'pie-chart', 'shield', 'users', 'award', 'globe', 'check-circle', 'bar-chart', 'link'],
  admin: ['shield', 'lock', 'building', 'database', 'cpu', 'scale', 'globe', 'activity', 'layers', 'compass'],
  auth: ['briefcase', 'user', 'shield', 'sparkles', 'rocket', 'check-circle', 'star', 'target', 'message', 'award'],
  splash: ['briefcase', 'sparkles', 'target', 'users', 'award', 'zap'],
  neutral: ['sparkles', 'star', 'zap', 'target', 'award', 'check-circle', 'compass', 'layers'],
}

interface FloatPosition {
  top?: string
  left?: string
  right?: string
  bottom?: string
  size: number
  delay: string
  rotate: string
  opacity: number
}

// Hand-tuned constellation — avoids random jitter between renders and keeps the
// field balanced around the content it decorates.
const positions: FloatPosition[] = [
  { top: '8%', left: '5%', size: 46, delay: '0s', rotate: '-8deg', opacity: 0.9 },
  { top: '18%', right: '7%', size: 38, delay: '1.2s', rotate: '10deg', opacity: 0.75 },
  { top: '42%', left: '2%', size: 34, delay: '2.4s', rotate: '6deg', opacity: 0.6 },
  { top: '62%', right: '3%', size: 50, delay: '0.6s', rotate: '-12deg', opacity: 0.8 },
  { bottom: '10%', left: '12%', size: 40, delay: '1.8s', rotate: '8deg', opacity: 0.7 },
  { bottom: '16%', right: '14%', size: 32, delay: '3s', rotate: '-6deg', opacity: 0.6 },
  { top: '4%', left: '42%', size: 28, delay: '2.2s', rotate: '14deg', opacity: 0.5 },
  { top: '30%', right: '24%', size: 26, delay: '0.9s', rotate: '-10deg', opacity: 0.45 },
  { bottom: '4%', left: '46%', size: 30, delay: '1.4s', rotate: '4deg', opacity: 0.5 },
  { top: '55%', left: '26%', size: 24, delay: '2.8s', rotate: '-4deg', opacity: 0.4 },
]

export default function FloatingIcons({
  variant = 'neutral',
  count = 7,
  className = '',
  alwaysVisible = false,
}: FloatingIconsProps) {
  const glyphs = glyphsByVariant[variant]
  const items = positions.slice(0, Math.min(count, positions.length))

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${alwaysVisible ? '' : 'hidden md:block'} ${className}`}
    >
      {items.map((pos, i) => {
        const glyph = glyphs[i % glyphs.length]
        if (!glyph) return null
        return (
          <span
            key={`${glyph}-${i}`}
            className="float-icon"
            style={{
              top: pos.top,
              left: pos.left,
              right: pos.right,
              bottom: pos.bottom,
              width: pos.size,
              height: pos.size,
              opacity: pos.opacity,
              animationDelay: pos.delay,
              transform: `rotate(${pos.rotate})`,
            }}
          >
            <Icon name={glyph} size={Math.round(pos.size * 0.46)} strokeWidth={1.6} />
          </span>
        )
      })}
    </div>
  )
}
