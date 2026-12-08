import { useSidebar } from '../../context/SidebarContext'
import { useRecruiterConnectionOptional } from '../../context/RecruiterConnectionContext'
import { Icon } from '../ui'
import PortalSidebar, { type PortalNavItem } from './PortalSidebar'

function RecruiterConnectionStatusBlock() {
  const connection = useRecruiterConnectionOptional()
  const { isCollapsed } = useSidebar()
  if (!connection) return null
  const { connectionId, companyName, status } = connection

  const shell = (tone: 'idle' | 'ok' | 'bad', label: string) => {
    const tones = {
      idle: {
        box: 'border-[hsl(var(--border))] bg-[hsl(var(--muted)/0.6)]',
        dot: 'bg-slate-400',
        text: 'text-[hsl(var(--muted-foreground))]',
        icon: 'link' as const,
      },
      ok: {
        box: 'border-emerald-500/30 bg-emerald-500/10',
        dot: 'bg-emerald-500',
        text: 'text-emerald-700 dark:text-emerald-300',
        icon: 'handshake' as const,
      },
      bad: {
        box: 'border-red-500/30 bg-red-500/10',
        dot: 'bg-red-500',
        text: 'text-red-700 dark:text-red-300',
        icon: 'alert' as const,
      },
    }
    const t = tones[tone]
    return (
      <div className={`px-3 pb-2 ${isCollapsed ? 'lg:flex lg:justify-center lg:px-2' : ''}`}>
        <div className={`flex items-center gap-2 rounded-lg border px-2.5 py-1.5 ${t.box}`}>
          <span className={`h-2 w-2 shrink-0 rounded-full ${t.dot} ${tone === 'ok' ? 'animate-pulse' : ''}`} />
          {isCollapsed ? (
            <Icon name={t.icon} size={13} className={t.text} />
          ) : (
            <span className={`truncate text-[11px] font-semibold ${t.text}`} title={label}>
              {label}
            </span>
          )}
        </div>
      </div>
    )
  }

  if (!connectionId) return shell('idle', 'No client connected')
  if (status === 'invalid') return shell('bad', 'Connection invalid')
  return shell('ok', companyName ? `Linked · ${companyName}` : 'Client connected')
}

const navItems: PortalNavItem[] = [
  { title: 'Dashboard Overview', path: '/recruiter', icon: 'dashboard', group: 'Hiring' },
  { title: 'Create Job Posting', path: '/recruiter/create-job', icon: 'plus', group: 'Hiring' },
  { title: 'Upload Candidates', path: '/recruiter/upload-candidates', icon: 'upload', group: 'Hiring' },
  { title: 'AI Shortlist', path: '/recruiter/screening', icon: 'user-check', group: 'Hiring' },
  { title: 'Search & Filter', path: '/recruiter/candidate-search', icon: 'search', group: 'Hiring' },
  { title: 'Submit Values', path: '/recruiter/values-assessment', icon: 'award', group: 'Workflow' },
  { title: 'Schedule Interview', path: '/recruiter/schedule-interview', icon: 'calendar', group: 'Workflow' },
  { title: 'Export Assessment', path: '/recruiter/export-reports', icon: 'download', group: 'Workflow' },
  { title: 'Live Client Monitoring', path: '/recruiter/client-jobs', icon: 'activity', group: 'Workflow' },
  { title: 'CV Builder', path: '/recruiter/cv-builder', icon: 'file-text', group: 'Workflow' },
  { title: 'Batch Operations', path: '/recruiter/batch-operations', icon: 'layers', group: 'Automation' },
  { title: 'Auto-Messaging', path: '/recruiter/automation', icon: 'zap', group: 'Automation' },
]

const controlCenterItem: PortalNavItem = {
  title: 'Command Center',
  path: '/control',
  icon: 'settings',
  group: 'Platform',
}

export default function RecruiterSidebar() {
  const items =
    import.meta.env.VITE_ENABLE_CONTROL_CENTER === 'true' ? [...navItems, controlCenterItem] : navItems

  return (
    <PortalSidebar
      roleLabel="Recruiter Console"
      roleIcon="briefcase"
      items={items}
      profilePath="/recruiter/cv-builder"
      defaultName="Recruiter"
      defaultEmail="recruiter@sampada.hr"
      rootPath="/recruiter"
      statusSlot={<RecruiterConnectionStatusBlock />}
    />
  )
}
