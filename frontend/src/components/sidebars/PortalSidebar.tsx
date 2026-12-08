import type { ReactNode } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useSidebar } from '../../context/SidebarContext'
import { useAuth } from '../../context/AuthContext'
import { authStorage, clearAuthStorage } from '../../utils/authStorage'
import ApiStatus from '../ApiStatus'
import { Icon, type IconName } from '../ui'

export interface PortalNavItem {
  title: string
  path: string
  icon: IconName
  group?: string
  badge?: string
}

interface PortalSidebarProps {
  roleLabel: string
  roleIcon: IconName
  items: PortalNavItem[]
  profilePath: string
  defaultName: string
  defaultEmail: string
  statusSlot?: ReactNode
  /** Match the dashboard root exactly instead of prefix-matching. */
  rootPath: string
}

/**
 * Shared portal sidebar: grouped navigation, gradient active states,
 * connection/health widgets and an account card.
 */
export default function PortalSidebar({
  roleLabel,
  roleIcon,
  items,
  profilePath,
  defaultName,
  defaultEmail,
  statusSlot,
  rootPath,
}: PortalSidebarProps) {
  const location = useLocation()
  const navigate = useNavigate()
  const { isCollapsed, isMobileOpen, closeMobile } = useSidebar()
  const { signOut, isGuest } = useAuth()

  const userName = authStorage.getItem('user_name') || defaultName
  const userEmail = authStorage.getItem('user_email') || defaultEmail
  const initial = userName.charAt(0).toUpperCase() || 'S'

  const isActive = (path: string) =>
    path === rootPath ? location.pathname === rootPath : location.pathname.startsWith(path)

  const handleLogout = async () => {
    try {
      await signOut()
      clearAuthStorage()
      navigate('/', { replace: true })
      window.location.href = '/'
    } catch (error) {
      console.error('Logout error:', error)
      clearAuthStorage()
      navigate('/', { replace: true })
      window.location.href = '/'
    }
  }

  const handleLinkClick = () => {
    if (window.innerWidth < 1024) closeMobile()
  }

  // Preserve the declared order while grouping.
  const groups: { label: string; items: PortalNavItem[] }[] = []
  for (const item of items) {
    const label = item.group || 'Workspace'
    const existing = groups.find((g) => g.label === label)
    if (existing) existing.items.push(item)
    else groups.push({ label, items: [item] })
  }

  return (
    <aside
      className={`glass-sidebar fixed left-0 top-16 z-50 flex h-[calc(100vh-4rem)] w-[17rem] flex-col overflow-hidden transition-all duration-300 ease-spring ${
        isMobileOpen ? 'translate-x-0' : '-translate-x-full'
      } lg:translate-x-0 ${isCollapsed ? 'lg:w-[5.25rem]' : 'lg:w-[17rem]'}`}
    >
      {/* Decorative gradient wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-[radial-gradient(90%_100%_at_0%_0%,hsl(var(--primary)/0.14),transparent_70%)]"
      />

      {/* Workspace header */}
      <div className={`relative flex items-center gap-3 px-4 pb-3 pt-5 ${isCollapsed ? 'lg:justify-center lg:px-2' : ''}`}>
        <span className="relative grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-gradient text-white shadow-[0_12px_24px_-12px_hsl(var(--primary)/0.9)]">
          <Icon name={roleIcon} size={19} strokeWidth={1.8} />
          <span className="absolute -right-1 -top-1 grid h-4 w-4 place-items-center rounded-full bg-[hsl(var(--surface))] text-[hsl(var(--primary))] shadow ring-1 ring-[hsl(var(--border))]">
            <Icon name="sparkles" size={9} strokeWidth={2.4} />
          </span>
        </span>
        {!isCollapsed && (
          <div className="min-w-0">
            <p className="truncate font-heading text-sm font-bold text-[hsl(var(--foreground))]">{roleLabel}</p>
            <p className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[hsl(var(--muted-foreground))]">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Live workspace
            </p>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className={`no-scrollbar relative flex-1 overflow-y-auto px-3 pb-4 ${isCollapsed ? 'lg:px-2' : ''}`}>
        {groups.map((group) => (
          <div key={group.label} className="mb-1">
            {!isCollapsed ? (
              <p className="section-label">{group.label}</p>
            ) : (
              <div className="mx-auto my-2 h-px w-6 bg-[hsl(var(--border))]" />
            )}
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const active = isActive(item.path)
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={handleLinkClick}
                    title={isCollapsed ? item.title : undefined}
                    aria-current={active ? 'page' : undefined}
                    className={`nav-item ${active ? 'nav-item-active' : ''} ${
                      isCollapsed ? 'lg:justify-center lg:px-0' : ''
                    }`}
                  >
                    <span className="nav-item-icon">
                      <Icon name={item.icon} size={17} strokeWidth={1.9} />
                    </span>
                    {!isCollapsed && (
                      <>
                        <span className="truncate">{item.title}</span>
                        {item.badge && (
                          <span className="ml-auto rounded-full bg-[hsl(var(--primary)/0.14)] px-1.5 py-0.5 text-[10px] font-bold text-[hsl(var(--primary))]">
                            {item.badge}
                          </span>
                        )}
                      </>
                    )}
                  </Link>
                )
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="relative border-t border-[hsl(var(--border)/0.8)] bg-[hsl(var(--surface)/0.6)] backdrop-blur-xl">
        {!isCollapsed && (
          <div className="px-3 pt-3">
            <ApiStatus />
          </div>
        )}
        {statusSlot}

        <div className={`px-3 py-2.5 ${isCollapsed ? 'flex justify-center px-2' : ''}`}>
          <button
            onClick={() => navigate(profilePath)}
            className={`flex w-full items-center gap-2.5 rounded-xl p-1.5 text-left transition-colors hover:bg-[hsl(var(--primary)/0.08)] ${
              isCollapsed ? 'justify-center' : ''
            }`}
            title="Open profile"
          >
            <span className="relative grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-gradient text-sm font-bold text-white shadow-md">
              {initial}
              <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[hsl(var(--surface))] bg-emerald-500" />
            </span>
            {!isCollapsed && (
              <span className="min-w-0">
                <span className="block truncate text-[13px] font-semibold text-[hsl(var(--foreground))]">{userName}</span>
                <span className="block truncate text-[11px] text-[hsl(var(--muted-foreground))]">{userEmail}</span>
              </span>
            )}
          </button>
        </div>

        <div className={`px-3 pb-3 ${isCollapsed ? 'px-2' : ''}`}>
          {isGuest ? (
            <button
              onClick={() => navigate('/auth')}
              title={isCollapsed ? 'Sign in' : undefined}
              className={`flex w-full items-center gap-2 rounded-xl border border-[hsl(var(--primary)/0.3)] bg-[hsl(var(--primary)/0.1)] px-3 py-2 text-[13px] font-semibold text-[hsl(var(--primary))] transition-all duration-300 hover:bg-[hsl(var(--primary))] hover:text-[hsl(var(--primary-foreground))] ${
                isCollapsed ? 'justify-center' : ''
              }`}
            >
              <Icon name="login" size={15} />
              {!isCollapsed && 'Sign in'}
            </button>
          ) : (
            <button
              onClick={() => void handleLogout()}
              title={isCollapsed ? 'Sign out' : undefined}
              className={`group flex w-full items-center gap-2 rounded-xl border border-[hsl(var(--destructive)/0.25)] bg-[hsl(var(--destructive)/0.08)] px-3 py-2 text-[13px] font-semibold text-[hsl(var(--destructive))] transition-all duration-300 hover:bg-[hsl(var(--destructive))] hover:text-[hsl(var(--destructive-foreground))] ${
                isCollapsed ? 'justify-center' : ''
              }`}
            >
              <Icon name="logout" size={15} className="transition-transform duration-300 group-hover:translate-x-0.5" />
              {!isCollapsed && 'Sign out'}
            </button>
          )}
        </div>
      </div>
    </aside>
  )
}
