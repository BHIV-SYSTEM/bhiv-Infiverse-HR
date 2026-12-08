import { Link, useLocation } from 'react-router-dom'
import { Icon, type IconName } from './icons'

type DockRole = 'candidate' | 'recruiter' | 'client'

const dockItems: Record<DockRole, { label: string; path: string; icon: IconName }[]> = {
  candidate: [
    { label: 'Home', path: '/candidate/dashboard', icon: 'dashboard' },
    { label: 'Jobs', path: '/candidate/jobs', icon: 'search' },
    { label: 'Applied', path: '/candidate/applied-jobs', icon: 'clipboard' },
    { label: 'Tasks', path: '/candidate/tasks', icon: 'check-square' },
    { label: 'Profile', path: '/candidate/profile', icon: 'user' },
  ],
  recruiter: [
    { label: 'Home', path: '/recruiter', icon: 'dashboard' },
    { label: 'Post', path: '/recruiter/create-job', icon: 'plus' },
    { label: 'Shortlist', path: '/recruiter/screening', icon: 'user-check' },
    { label: 'Talent', path: '/recruiter/candidate-search', icon: 'users' },
    { label: 'Clients', path: '/recruiter/client-jobs', icon: 'handshake' },
  ],
  client: [
    { label: 'Home', path: '/client', icon: 'dashboard' },
    { label: 'Jobs', path: '/client/jobs', icon: 'briefcase' },
    { label: 'Matches', path: '/client/matches', icon: 'target' },
    { label: 'Candidates', path: '/client/candidates', icon: 'users' },
    { label: 'Reports', path: '/client/reports', icon: 'bar-chart' },
  ],
}

/**
 * Mobile-only bottom dock — keeps the five primary destinations one thumb away.
 */
export default function MobileDock({ role }: { role: DockRole }) {
  const location = useLocation()
  const items = dockItems[role]

  const isActive = (path: string) => {
    const root = role === 'candidate' ? '/candidate/dashboard' : role === 'recruiter' ? '/recruiter' : '/client'
    return path === root ? location.pathname === root : location.pathname.startsWith(path)
  }

  return (
    <nav
      aria-label="Primary navigation"
      className="no-print fixed inset-x-0 bottom-0 z-40 lg:hidden"
    >
      <div className="mx-auto mb-3 flex max-w-md items-center justify-around gap-0.5 rounded-2xl border border-[hsl(var(--border)/0.85)] bg-[hsl(var(--surface)/0.9)] px-1.5 py-1.5 shadow-lg backdrop-blur-2xl">
        {items.map((item) => {
          const active = isActive(item.path)
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`relative flex flex-1 flex-col items-center gap-0.5 rounded-xl px-1 py-1.5 text-[10px] font-semibold transition-all duration-300 ${
                active
                  ? 'text-[hsl(var(--primary))]'
                  : 'text-[hsl(var(--muted-foreground))] active:scale-95'
              }`}
            >
              {active && (
                <span className="absolute inset-0 rounded-xl bg-[hsl(var(--primary)/0.12)]" />
              )}
              <Icon name={item.icon} size={19} className="relative" strokeWidth={active ? 2.2 : 1.8} />
              <span className="relative">{item.label}</span>
              {active && (
                <span className="absolute -top-1.5 h-1 w-6 rounded-full bg-brand-gradient" />
              )}
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
