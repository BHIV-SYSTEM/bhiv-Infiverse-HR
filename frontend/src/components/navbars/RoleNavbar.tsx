import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useSidebar } from '../../context/SidebarContext'
import { useAuth } from '../../context/AuthContext'
import { authStorage, clearAuthStorage } from '../../utils/authStorage'
import { BrandMark, Icon, ThemeMenu, type IconName } from '../ui'
import {
  getPortalNotifications,
  markAllPortalNotificationsRead,
  markPortalNotificationRead,
  type PortalNotification,
} from '../../services/api'

interface RoleNavbarProps {
  role: 'candidate' | 'recruiter' | 'client'
}

const roleConfig = {
  candidate: {
    title: 'Candidate Portal',
    short: 'Candidate',
    homePath: '/candidate/dashboard',
    profilePath: '/candidate/profile',
    searchPath: '/candidate/jobs',
    icon: 'user' as IconName,
    links: [
      { label: 'Overview', path: '/candidate/dashboard', icon: 'dashboard' as IconName },
      { label: 'Find Jobs', path: '/candidate/jobs', icon: 'search' as IconName },
      { label: 'Applications', path: '/candidate/applied-jobs', icon: 'clipboard' as IconName },
      { label: 'Interviews', path: '/candidate/interviews', icon: 'calendar' as IconName },
    ],
  },
  recruiter: {
    title: 'Recruiter Console',
    short: 'Recruiter',
    homePath: '/recruiter',
    profilePath: '/recruiter/cv-builder',
    searchPath: '/recruiter/candidate-search',
    icon: 'briefcase' as IconName,
    links: [
      { label: 'Overview', path: '/recruiter', icon: 'dashboard' as IconName },
      { label: 'Post Job', path: '/recruiter/create-job', icon: 'plus' as IconName },
      { label: 'Shortlist', path: '/recruiter/screening', icon: 'user-check' as IconName },
      { label: 'Talent Pool', path: '/recruiter/candidate-search', icon: 'users' as IconName },
    ],
  },
  client: {
    title: 'Client Dashboard',
    short: 'Client',
    homePath: '/client',
    profilePath: '/client',
    searchPath: '/client/candidates',
    icon: 'building' as IconName,
    links: [
      { label: 'Overview', path: '/client', icon: 'dashboard' as IconName },
      { label: 'Jobs', path: '/client/jobs', icon: 'briefcase' as IconName },
      { label: 'Candidates', path: '/client/candidates', icon: 'users' as IconName },
      { label: 'Matches', path: '/client/matches', icon: 'target' as IconName },
    ],
  },
}

export default function RoleNavbar({ role }: RoleNavbarProps) {
  const { isCollapsed, toggleSidebar, toggleMobile } = useSidebar()
  const { signOut, userName, isGuest } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const config = roleConfig[role]

  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [notifications, setNotifications] = useState<PortalNotification[]>([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [loadingNotifications, setLoadingNotifications] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const notificationsRef = useRef<HTMLDivElement | null>(null)
  const userMenuRef = useRef<HTMLDivElement | null>(null)
  const notificationsSignatureRef = useRef<string>('')

  const displayName =
    userName || authStorage.getItem('user_name') || config.short
  const displayEmail = authStorage.getItem('user_email') || `${role}@sampada.hr`
  const initial = displayName.charAt(0).toUpperCase() || role.charAt(0).toUpperCase()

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

  const loadNotifications = async (silent = true) => {
    try {
      if (!silent) setLoadingNotifications(true)
      const data = await getPortalNotifications(20)
      const nextNotifications = Array.isArray(data.notifications) ? data.notifications : []
      const nextUnread = Number(data.unread_count || 0)
      setNotifications(nextNotifications)
      setUnreadCount(nextUnread)

      const latestId = nextNotifications[0]?.id || ''
      const signature = `${role}:${latestId}:${nextUnread}:${nextNotifications.length}`
      if (notificationsSignatureRef.current !== signature) {
        notificationsSignatureRef.current = signature
        window.dispatchEvent(
          new CustomEvent('portal-notifications-updated', {
            detail: { role, unreadCount: nextUnread, latestNotificationId: latestId },
          })
        )
      }
    } catch {
      // Silent fail: bell is auxiliary UI
    } finally {
      if (!silent) setLoadingNotifications(false)
    }
  }

  useEffect(() => {
    loadNotifications(true)
    const interval = setInterval(() => loadNotifications(true), 20000)
    const onVisible = () => {
      if (document.visibilityState === 'visible') loadNotifications(true)
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      clearInterval(interval)
      document.removeEventListener('visibilitychange', onVisible)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const onClickOutside = (event: MouseEvent) => {
      if (notificationsRef.current && !notificationsRef.current.contains(event.target as Node)) {
        setNotificationsOpen(false)
      }
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setUserMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', onClickOutside)
    return () => document.removeEventListener('mousedown', onClickOutside)
  }, [])

  const handleOpenNotifications = async () => {
    setUserMenuOpen(false)
    setNotificationsOpen((prev) => !prev)
    await loadNotifications(false)
  }

  const handleMarkAllNotificationsRead = async () => {
    try {
      await markAllPortalNotificationsRead()
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })))
      setUnreadCount(0)
    } catch {
      // no-op
    }
  }

  const handleMarkNotificationRead = async (notificationId: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === notificationId ? { ...n, is_read: true } : n)))
    setUnreadCount((prev) => Math.max(0, prev - 1))
    try {
      await markPortalNotificationRead(notificationId)
    } catch {
      // no-op
    }
  }

  const handleNotificationClick = (item: PortalNotification) => {
    void handleMarkNotificationRead(item.id)
    const payload = (item.payload || {}) as Record<string, unknown>
    const applicationId = typeof payload.application_id === 'string' ? payload.application_id : ''
    if (role === 'candidate' && item.kind === 'document_request') {
      setNotificationsOpen(false)
      navigate(
        applicationId
          ? `/candidate/applied-jobs?application=${encodeURIComponent(applicationId)}`
          : '/candidate/applied-jobs'
      )
    }
  }

  const isActive = (path: string) =>
    path === config.homePath ? location.pathname === path : location.pathname.startsWith(path)

  return (
    <nav className="fixed inset-x-0 top-0 z-50 h-16 border-b border-[hsl(var(--border)/0.75)] bg-[hsl(var(--surface)/0.82)] shadow-[0_1px_0_rgba(255,255,255,0.45)_inset,0_10px_30px_-24px_rgba(2,6,23,0.5)] backdrop-blur-2xl">
      {/* Brand hairline */}
      <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[hsl(var(--primary)/0.7)] to-transparent opacity-70" />

      <div className="mx-auto flex h-full max-w-[1800px] items-center justify-between gap-2 px-2.5 sm:px-4">
        {/* ---------- Left: menu + brand + role ---------- */}
        <div className="flex min-w-0 items-center gap-2">
          <button
            onClick={toggleMobile}
            className="grid h-10 w-10 place-items-center rounded-xl text-[hsl(var(--muted-foreground))] transition-colors hover:bg-[hsl(var(--muted))] hover:text-[hsl(var(--foreground))] lg:hidden"
            title="Open navigation"
            aria-label="Open navigation"
          >
            <Icon name="menu" size={21} />
          </button>

          <button
            onClick={toggleSidebar}
            className="hidden items-center gap-2.5 rounded-xl py-1 pl-1 pr-2.5 transition-colors hover:bg-[hsl(var(--muted)/0.6)] lg:flex"
            title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            <BrandMark size={38} />
            <span className="text-left leading-none">
              <span className="block font-heading text-lg font-bold tracking-tight text-shimmer">Sampada</span>
              <span className="mt-1 flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[hsl(var(--muted-foreground))]">
                <Icon name={config.icon} size={10} strokeWidth={2.4} />
                {config.title}
              </span>
            </span>
          </button>

          {/* Mobile brand */}
          <Link to={config.homePath} className="flex items-center gap-2 lg:hidden">
            <BrandMark size={32} glow={false} />
            <span className="font-heading text-base font-bold tracking-tight text-shimmer">Sampada</span>
          </Link>

          {/* Desktop quick links */}
          <div className="ml-2 hidden items-center gap-1 xl:flex">
            {config.links.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`group flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-[13px] font-semibold transition-all duration-300 ${
                  isActive(link.path)
                    ? 'bg-[hsl(var(--primary)/0.12)] text-[hsl(var(--primary))]'
                    : 'text-[hsl(var(--muted-foreground))] hover:bg-[hsl(var(--muted)/0.8)] hover:text-[hsl(var(--foreground))]'
                }`}
              >
                <Icon
                  name={link.icon}
                  size={15}
                  className="transition-transform duration-300 group-hover:scale-110"
                />
                {link.label}
              </Link>
            ))}
          </div>
        </div>

        {/* ---------- Right: actions ---------- */}
        <div className="flex items-center gap-0.5 sm:gap-1">
          <Link
            to={config.searchPath}
            className="group hidden h-10 w-10 place-items-center rounded-xl text-[hsl(var(--muted-foreground))] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[hsl(var(--surface))] hover:text-[hsl(var(--primary))] hover:shadow-soft sm:grid"
            title={role === 'candidate' ? 'Search jobs' : role === 'recruiter' ? 'Search candidates' : 'Review candidates'}
          >
            <Icon name="search" size={19} className="transition-transform duration-300 group-hover:scale-110" />
          </Link>

          <ThemeMenu />

          {/* Notifications */}
          <div className="relative" ref={notificationsRef}>
            <button
              onClick={() => void handleOpenNotifications()}
              className={`group relative grid h-10 w-10 place-items-center rounded-xl transition-all duration-300 hover:-translate-y-0.5 hover:bg-[hsl(var(--surface))] hover:shadow-soft ${
                notificationsOpen
                  ? 'bg-[hsl(var(--surface))] text-[hsl(var(--primary))]'
                  : 'text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--primary))]'
              }`}
              title="Notifications"
              aria-label="Notifications"
            >
              <Icon name="bell" size={19} className="transition-transform duration-300 group-hover:-rotate-12" />
              {unreadCount > 0 && (
                <>
                  <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-red-500" />
                  <span className="absolute right-1.5 top-1.5 h-2 w-2 animate-ping rounded-full bg-red-500/70" />
                  <span className="absolute -right-0.5 -top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white ring-2 ring-[hsl(var(--surface))]">
                    {unreadCount > 99 ? '99+' : unreadCount}
                  </span>
                </>
              )}
            </button>

            {notificationsOpen && (
              <div className="absolute right-0 z-[70] mt-2 w-[22rem] max-w-[calc(100vw-1.5rem)] origin-top-right animate-scale-in overflow-hidden rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--popover))] shadow-lg">
                <div className="flex items-center justify-between border-b border-[hsl(var(--border))] px-4 py-3">
                  <div className="flex items-center gap-2">
                    <span className="icon-tile-soft h-7 w-7 rounded-lg">
                      <Icon name="bell" size={14} />
                    </span>
                    <p className="text-sm font-bold text-[hsl(var(--foreground))]">Notifications</p>
                    {unreadCount > 0 && (
                      <span className="rounded-full bg-[hsl(var(--primary)/0.12)] px-1.5 py-0.5 text-[10px] font-bold text-[hsl(var(--primary))]">
                        {unreadCount} new
                      </span>
                    )}
                  </div>
                  <button
                    onClick={() => void handleMarkAllNotificationsRead()}
                    className="text-[11px] font-semibold text-[hsl(var(--primary))] hover:underline disabled:opacity-40"
                    disabled={unreadCount === 0}
                  >
                    Mark all read
                  </button>
                </div>
                <div className="max-h-80 overflow-y-auto">
                  {loadingNotifications ? (
                    <div className="space-y-2 p-3">
                      {[0, 1, 2].map((i) => (
                        <div key={i} className="h-14 animate-pulse rounded-xl bg-[hsl(var(--muted))]" />
                      ))}
                    </div>
                  ) : notifications.length === 0 ? (
                    <div className="flex flex-col items-center gap-2 px-4 py-10 text-center">
                      <span className="icon-tile-soft">
                        <Icon name="inbox" size={18} />
                      </span>
                      <p className="text-sm font-medium text-[hsl(var(--muted-foreground))]">You're all caught up.</p>
                    </div>
                  ) : (
                    notifications.map((item) => (
                      <button
                        key={item.id}
                        onClick={() => handleNotificationClick(item)}
                        className={`flex w-full items-start gap-3 border-b border-[hsl(var(--border)/0.6)] px-4 py-3 text-left transition-colors last:border-b-0 hover:bg-[hsl(var(--primary)/0.06)] ${
                          item.is_read ? '' : 'bg-[hsl(var(--primary)/0.05)]'
                        }`}
                      >
                        <span
                          className={`mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg ${
                            item.is_read
                              ? 'bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))]'
                              : 'bg-[hsl(var(--primary)/0.14)] text-[hsl(var(--primary))]'
                          }`}
                        >
                          <Icon name={item.kind === 'document_request' ? 'file-text' : 'bell'} size={15} />
                        </span>
                        <span className="min-w-0">
                          <span className="block text-[13px] font-semibold text-[hsl(var(--foreground))]">
                            {item.title}
                          </span>
                          <span className="mt-0.5 block line-clamp-2 text-xs text-[hsl(var(--muted-foreground))]">
                            {item.message}
                          </span>
                          <span className="mt-1 block text-[10px] text-[hsl(var(--muted-foreground)/0.8)]">
                            {new Date(item.created_at).toLocaleString()}
                          </span>
                        </span>
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="mx-1 hidden h-6 w-px bg-[hsl(var(--border))] sm:block" />

          {/* User menu */}
          <div className="relative" ref={userMenuRef}>
            <button
              onClick={() => {
                setNotificationsOpen(false)
                setUserMenuOpen((prev) => !prev)
              }}
              className="flex items-center gap-2 rounded-xl py-1 pl-1 pr-1 transition-all duration-300 hover:bg-[hsl(var(--muted)/0.7)] sm:pr-2"
              aria-haspopup="true"
              aria-expanded={userMenuOpen}
              title="Account"
            >
              <span className="relative grid h-8 w-8 place-items-center rounded-full bg-brand-gradient text-[13px] font-bold text-white shadow-md ring-2 ring-[hsl(var(--surface))]">
                {initial}
                <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[hsl(var(--surface))] bg-emerald-500" />
              </span>
              <span className="hidden text-left leading-tight lg:block">
                <span className="block max-w-[10rem] truncate text-[13px] font-semibold text-[hsl(var(--foreground))]">
                  {displayName}
                </span>
                <span className="block text-[10px] font-medium uppercase tracking-wide text-[hsl(var(--muted-foreground))]">
                  {config.short}
                </span>
              </span>
              <Icon name="chevron-down" size={14} className="hidden text-[hsl(var(--muted-foreground))] sm:block" />
            </button>

            {userMenuOpen && (
              <div className="absolute right-0 z-[70] mt-2 w-60 origin-top-right animate-scale-in overflow-hidden rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--popover))] shadow-lg">
                <div className="flex items-center gap-3 border-b border-[hsl(var(--border))] bg-[hsl(var(--primary)/0.05)] px-4 py-3">
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-brand-gradient text-sm font-bold text-white">
                    {initial}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold text-[hsl(var(--foreground))]">{displayName}</span>
                    <span className="block truncate text-xs text-[hsl(var(--muted-foreground))]">{displayEmail}</span>
                  </span>
                </div>
                <div className="p-1.5">
                  <button
                    onClick={() => {
                      setUserMenuOpen(false)
                      navigate(config.profilePath)
                    }}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-[hsl(var(--foreground))] transition-colors hover:bg-[hsl(var(--muted))]"
                  >
                    <Icon name="user" size={16} className="text-[hsl(var(--muted-foreground))]" />
                    {role === 'recruiter' ? 'CV Builder' : 'My profile'}
                  </button>
                  <Link
                    to="/welcome"
                    onClick={() => setUserMenuOpen(false)}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-[hsl(var(--foreground))] transition-colors hover:bg-[hsl(var(--muted))]"
                  >
                    <Icon name="compass" size={16} className="text-[hsl(var(--muted-foreground))]" />
                    Explore Sampada
                  </Link>
                  <div className="my-1 h-px bg-[hsl(var(--border))]" />
                  {isGuest ? (
                    <button
                      onClick={() => {
                        setUserMenuOpen(false)
                        navigate('/auth')
                      }}
                      className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-semibold text-[hsl(var(--primary))] transition-colors hover:bg-[hsl(var(--primary)/0.08)]"
                    >
                      <Icon name="login" size={16} />
                      Sign in
                    </button>
                  ) : (
                    <button
                      onClick={() => void handleLogout()}
                      className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-semibold text-red-600 transition-colors hover:bg-red-500/10 dark:text-red-400"
                    >
                      <Icon name="logout" size={16} />
                      Sign out
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}
