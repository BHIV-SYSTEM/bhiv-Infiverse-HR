import { useEffect, useState } from 'react'
import { Icon, type IconName } from './ui'

interface SplashScreenProps {
  onComplete: () => void
}

const orbitIcons: { icon: IconName; label: string }[] = [
  { icon: 'users', label: 'People' },
  { icon: 'target', label: 'Matching' },
  { icon: 'shield', label: 'Trust' },
  { icon: 'sparkles', label: 'Intelligence' },
  { icon: 'calendar', label: 'Interviews' },
  { icon: 'award', label: 'Offers' },
]

export default function SplashScreen({ onComplete }: SplashScreenProps) {
  const [progress, setProgress] = useState(0)
  const [fadeOut, setFadeOut] = useState(false)

  useEffect(() => {
    const progressInterval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(progressInterval)
          return 100
        }
        return prev + 2
      })
    }, 40)

    const timer = setTimeout(() => {
      setFadeOut(true)
      setTimeout(onComplete, 500)
    }, 2500)

    return () => {
      clearInterval(progressInterval)
      clearTimeout(timer)
    }
  }, [onComplete])

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-[hsl(var(--background))] transition-opacity duration-500 ${
        fadeOut ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      {/* Ambient field */}
      <div className="absolute inset-0 bg-page-mesh" aria-hidden="true" />
      <div className="absolute inset-0 bg-grid opacity-[0.16] [mask-image:radial-gradient(60%_60%_at_50%_45%,#000_10%,transparent_75%)]" aria-hidden="true" />
      <div className="absolute left-1/2 top-1/2 h-[30rem] w-[30rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[hsl(var(--primary)/0.14)] blur-3xl animate-pulse" aria-hidden="true" />

      <div className="relative z-10 flex flex-col items-center px-6 text-center">
        {/* Orbit stage */}
        <div className="relative mb-10 grid h-56 w-56 place-items-center sm:h-64 sm:w-64">
          {/* Static rings */}
          <div className="absolute inset-0 rounded-full border border-[hsl(var(--primary)/0.18)]" />
          <div className="absolute inset-6 rounded-full border border-dashed border-[hsl(var(--secondary)/0.22)]" />
          <div className="absolute inset-12 rounded-full border border-[hsl(var(--border)/0.8)]" />

          {/* Rotating icon orbit */}
          <div className="absolute inset-0 animate-spin-slow" aria-hidden="true">
            {orbitIcons.map((item, index) => {
              const angle = (index / orbitIcons.length) * 360
              return (
                <span
                  key={item.icon}
                  className="absolute left-1/2 top-1/2 grid h-10 w-10 place-items-center rounded-xl border border-[hsl(var(--border)/0.8)] bg-[hsl(var(--surface)/0.85)] text-[hsl(var(--primary))] shadow-soft backdrop-blur"
                  style={{
                    transform: `translate(-50%, -50%) rotate(${angle}deg) translateY(-7.6rem) rotate(-${angle}deg)`,
                  }}
                >
                  <Icon name={item.icon} size={17} strokeWidth={1.7} />
                </span>
              )
            })}
          </div>

          {/* Core logo */}
          <div className="relative grid h-28 w-28 place-items-center rounded-[2rem] bg-brand-gradient p-[3px] shadow-[0_30px_60px_-25px_hsl(var(--primary)/0.85)] sm:h-32 sm:w-32">
            <div className="grid h-full w-full place-items-center rounded-[1.85rem] bg-[hsl(var(--surface))]">
              <Icon name="briefcase" size={44} strokeWidth={1.5} className="text-[hsl(var(--primary))]" />
            </div>
            <span className="absolute -right-2 -top-2 grid h-8 w-8 place-items-center rounded-full bg-[hsl(var(--surface))] text-[hsl(var(--accent))] shadow-md ring-1 ring-[hsl(var(--border))] animate-float-soft">
              <Icon name="sparkles" size={15} />
            </span>
          </div>
        </div>

        <h1 className="font-heading text-4xl font-bold tracking-tight text-shimmer sm:text-5xl">Sampada</h1>
        <p className="mt-3 max-w-sm text-sm text-[hsl(var(--muted-foreground))] sm:text-base">
          One workspace for recruiters, clients and candidates.
        </p>

        {/* Progress */}
        <div className="mt-9 w-64 max-w-[75vw]">
          <div className="h-1.5 overflow-hidden rounded-full bg-[hsl(var(--muted))]">
            <div
              className="h-full rounded-full bg-brand-gradient shadow-[0_0_14px_hsl(var(--primary)/0.6)] transition-all duration-100 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="mt-3 flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.16em] text-[hsl(var(--muted-foreground))]">
            <span>Preparing workspace</span>
            <span className="tabular-nums text-[hsl(var(--primary))]">{Math.round(progress)}%</span>
          </div>
        </div>
      </div>

      <div className="absolute bottom-8 flex flex-col items-center gap-1.5">
        <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[hsl(var(--muted-foreground))]">
          <Icon name="shield" size={12} />
          Secure by design
        </div>
        <p className="text-[11px] text-[hsl(var(--muted-foreground)/0.8)]">Powered by BHIV · Built for modern hiring</p>
      </div>
    </div>
  )
}
