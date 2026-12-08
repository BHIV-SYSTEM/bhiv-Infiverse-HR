import { useState, useEffect } from 'react'
import { useSidebar } from '../../context/SidebarContext'
import { Icon } from '../ui'
import PortalSidebar, { type PortalNavItem } from './PortalSidebar'
import {
  getClientConnectedRecruiter,
  subscribeClientConnectionEvents,
  checkConnectionHealth,
  fetchTenantInfo,
  type ClientConnectedRecruiter,
} from '../../services/api'

function ClientConnectedRecruiterStatusBlock() {
  const { isCollapsed } = useSidebar()
  const [data, setData] = useState<ClientConnectedRecruiter | null>(null)

  // Initial fetch and SSE subscription
  useEffect(() => {
    let cancelled = false
    const abort = new AbortController()
    const run = async () => {
      try {
        const result = await getClientConnectedRecruiter()
        if (!cancelled) setData(result)
      } catch {
        if (!cancelled) setData({ connected_count: 0, status: 'none' })
      }
    }
    run()
    const unsubscribe = subscribeClientConnectionEvents((ev) => {
      if (cancelled) return
      if (ev.event === 'connected' || ev.event === 'disconnected') {
        const count = typeof ev.connected_count === 'number' ? ev.connected_count : 0
        setData({ connected_count: count, status: count > 0 ? 'connected' : 'none' })
      }
    }, abort.signal)

    return () => {
      cancelled = true
      unsubscribe()
      abort.abort()
    }
  }, [])

  // Bidirectional health check - runs every 30 seconds ONLY when recruiters are connected
  useEffect(() => {
    const count = data?.connected_count ?? 0
    if (count === 0 || data?.status !== 'connected') {
      return
    }

    let cancelled = false

    const performHealthCheck = async () => {
      if (cancelled) return
      try {
        console.log('[Client Health Check] Starting check - recruiters connected:', count)
        const result = await checkConnectionHealth()
        if (cancelled) return

        console.log('[Client Health Check] Result:', result)

        if (result.healthy && typeof result.connected_count === 'number') {
          setData({
            connected_count: result.connected_count,
            status: result.connected_count > 0 ? 'connected' : 'none',
          })
          console.log('[Client Health Check] Updated connection count:', result.connected_count)
        } else if (!result.healthy) {
          console.warn('[Client Health Check] Connection unhealthy:', result.reason)
        }
      } catch (err) {
        console.error('[Client Health Check] Error:', err)
      }
    }

    const timeoutId = window.setTimeout(() => {
      performHealthCheck()
    }, 5000)

    const intervalId = window.setInterval(() => {
      performHealthCheck()
    }, 30000)

    return () => {
      cancelled = true
      window.clearTimeout(timeoutId)
      window.clearInterval(intervalId)
    }
  }, [data?.connected_count, data?.status])

  const count = data?.connected_count ?? 0
  const connected = data?.status !== 'none' && count > 0
  const label = connected
    ? count === 1
      ? '1 recruiter connected'
      : `${count} recruiters connected`
    : 'No recruiter connected'

  return (
    <div className={`px-3 pb-2 ${isCollapsed ? 'lg:flex lg:justify-center lg:px-2' : ''}`}>
      <div
        className={`flex items-center gap-2 rounded-lg border px-2.5 py-1.5 ${
          connected
            ? 'border-emerald-500/30 bg-emerald-500/10'
            : 'border-[hsl(var(--border))] bg-[hsl(var(--muted)/0.6)]'
        }`}
      >
        <span
          className={`h-2 w-2 shrink-0 rounded-full ${connected ? 'animate-pulse bg-emerald-500' : 'bg-slate-400'}`}
        />
        {isCollapsed ? (
          <Icon
            name={connected ? 'handshake' : 'link'}
            size={13}
            className={connected ? 'text-emerald-600 dark:text-emerald-400' : 'text-[hsl(var(--muted-foreground))]'}
          />
        ) : (
          <span
            className={`truncate text-[11px] font-semibold ${
              connected ? 'text-emerald-700 dark:text-emerald-300' : 'text-[hsl(var(--muted-foreground))]'
            }`}
            title={label}
          >
            {label}
          </span>
        )}
      </div>
    </div>
  )
}

const baseNavItems: PortalNavItem[] = [
  { title: 'Dashboard', path: '/client', icon: 'dashboard', group: 'Overview' },
  { title: 'Jobs', path: '/client/jobs', icon: 'briefcase', group: 'Overview' },
  { title: 'Match Results', path: '/client/matches', icon: 'target', group: 'Overview' },
  { title: 'Review Candidates', path: '/client/candidates', icon: 'users', group: 'Overview' },
  { title: 'Live Monitoring', path: '/client/live-monitoring', icon: 'activity', group: 'Insights' },
  { title: 'Reports & Analytics', path: '/client/reports', icon: 'bar-chart', group: 'Insights' },
  { title: 'NDA Approvals', path: '/client/ndas', icon: 'shield', group: 'Insights' },
]

export default function ClientSidebar() {
  const [isKeyAccount, setIsKeyAccount] = useState(false)

  // Sub-Clients management is only meaningful for key accounts (e.g. SVA)
  // inside the tenant hierarchy; hidden for everyone else (fail-closed).
  useEffect(() => {
    let cancelled = false
    const run = async () => {
      try {
        const info = await fetchTenantInfo()
        if (!cancelled) setIsKeyAccount(info?.is_key_account === true)
      } catch {
        if (!cancelled) setIsKeyAccount(false)
      }
    }
    run()
    return () => {
      cancelled = true
    }
  }, [])

  const items = [...baseNavItems]

  if (isKeyAccount) {
    items.push({ title: 'Sub-Clients', path: '/client/sub-clients', icon: 'layers', group: 'Account' })
  }
  if (import.meta.env.VITE_ENABLE_CONTROL_CENTER === 'true') {
    items.push({ title: 'Command Center', path: '/control', icon: 'settings', group: 'Platform' })
  }

  return (
    <PortalSidebar
      roleLabel="Client Workspace"
      roleIcon="building"
      items={items}
      profilePath="/client"
      defaultName="Client"
      defaultEmail="client@sampada.hr"
      rootPath="/client"
      statusSlot={<ClientConnectedRecruiterStatusBlock />}
    />
  )
}
