import FloatingIcons from './FloatingIcons'

type Variant = 'candidate' | 'recruiter' | 'client' | 'admin' | 'auth' | 'splash' | 'neutral'

interface AuroraBackgroundProps {
  variant?: Variant
  /** 0 = just gradients, 1 = gradients + grid, 2 = + floating icons */
  intensity?: 0 | 1 | 2
  /** Render as `fixed` (app shell) instead of `absolute` (page section). */
  fixed?: boolean
  className?: string
  iconCount?: number
}

/**
 * Ambient product backdrop: aurora mesh + subtle grid + drifting icon field.
 * Purely decorative — never intercepts pointer events.
 */
export default function AuroraBackground({
  variant = 'neutral',
  intensity = 2,
  fixed = true,
  className = '',
  iconCount = 7,
}: AuroraBackgroundProps) {
  return (
    <div
      aria-hidden="true"
      className={`${fixed ? 'fixed' : 'absolute'} inset-0 -z-10 overflow-hidden pointer-events-none ${className}`}
    >
      {/* Aurora blobs */}
      <div className="absolute -top-40 -left-32 h-[34rem] w-[34rem] rounded-full bg-[hsl(var(--page-glow-1)/0.16)] blur-3xl animate-drift" />
      <div
        className="absolute -top-24 right-[-10rem] h-[30rem] w-[30rem] rounded-full bg-[hsl(var(--page-glow-2)/0.14)] blur-3xl animate-drift"
        style={{ animationDelay: '-7s' }}
      />
      <div
        className="absolute bottom-[-14rem] left-1/3 h-[28rem] w-[28rem] rounded-full bg-[hsl(var(--page-glow-3)/0.12)] blur-3xl animate-drift"
        style={{ animationDelay: '-14s' }}
      />

      {/* Fine grid, masked to fade at the edges */}
      {intensity >= 1 && (
        <div className="absolute inset-0 bg-grid opacity-[0.22] [mask-image:radial-gradient(70%_60%_at_50%_20%,#000_10%,transparent_75%)]" />
      )}

      {/* Soft vignette for depth */}
      <div className="absolute inset-0 bg-[radial-gradient(120%_100%_at_50%_0%,transparent_40%,hsl(var(--background)/0.65)_100%)]" />

      {intensity >= 2 && <FloatingIcons variant={variant} count={iconCount} />}
    </div>
  )
}
