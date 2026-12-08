import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import {
  getCandidateDashboardStats,
  getCandidateApplications,
  getInterviews,
  type DashboardStats,
  type Application,
  type Interview,
} from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import { authStorage } from '../../utils/authStorage'
import { Icon, PageHero, SectionCard, StatTile, type IconName } from '../../components/ui'

const quickActions: { label: string; hint: string; icon: IconName; path: string; tone: string }[] = [
  { label: 'Update profile', hint: 'Keep your profile fresh', icon: 'user', path: '/candidate/profile', tone: 'from-blue-500/15 to-cyan-500/10 text-blue-600 dark:text-blue-300' },
  { label: 'Browse jobs', hint: 'Find your next role', icon: 'search', path: '/candidate/jobs', tone: 'from-emerald-500/15 to-teal-500/10 text-emerald-600 dark:text-emerald-300' },
  { label: 'Applications', hint: 'Track every status', icon: 'clipboard', path: '/candidate/applied-jobs', tone: 'from-violet-500/15 to-fuchsia-500/10 text-violet-600 dark:text-violet-300' },
  { label: 'My tasks', hint: 'Stay on top of steps', icon: 'check-square', path: '/candidate/tasks', tone: 'from-amber-500/15 to-orange-500/10 text-amber-600 dark:text-amber-300' },
  { label: 'Feedback', hint: 'See interview notes', icon: 'message', path: '/candidate/feedback', tone: 'from-rose-500/15 to-pink-500/10 text-rose-600 dark:text-rose-300' },
]

export default function CandidateDashboard() {
  const navigate = useNavigate()
  const { userName: authUserName } = useAuth()
  const userName = authUserName || authStorage.getItem('user_name') || 'Candidate'

  const [stats, setStats] = useState<DashboardStats>({
    total_applications: 0,
    interviews_scheduled: 0,
    profile_views: 0,
    shortlisted: 0,
    offers_received: 0,
  })
  const [recentApplications, setRecentApplications] = useState<Application[]>([])
  const [upcomingInterviews, setUpcomingInterviews] = useState<Interview[]>([])
  const [loading, setLoading] = useState(true)
  // Only trust token that was present at mount; do not set authReady from user updates,
  // since AuthContext may set user before token verification completes during signup.
  const [authReady] = useState(() => !!authStorage.getItem('auth_token'))

  useEffect(() => {
    const currentBackendId = authStorage.getItem('backend_candidate_id')
    if (!authReady || !currentBackendId) {
      setLoading(false)
      return
    }
    loadDashboardData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authReady])

  const loadDashboardData = async () => {
    const token = authStorage.getItem('auth_token')
    const currentBackendId = authStorage.getItem('backend_candidate_id')
    if (!currentBackendId || !token) {
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      const [statsData, applicationsData, interviewsData] = await Promise.all([
        getCandidateDashboardStats(currentBackendId),
        getCandidateApplications(currentBackendId),
        getInterviews(currentBackendId),
      ])

      setStats(statsData)
      setRecentApplications(applicationsData.slice(0, 3))
      setUpcomingInterviews(interviewsData.filter((i) => i.status === 'scheduled').slice(0, 2))
    } catch (error) {
      console.error('Failed to load dashboard data:', error)
      toast.error('Failed to load dashboard data')
    } finally {
      setLoading(false)
    }
  }

  const statCards = [
    { label: 'Applied jobs', value: stats.total_applications, icon: 'clipboard' as IconName, tone: 'info' as const, hint: 'Total applications' },
    { label: 'Interviews', value: stats.interviews_scheduled, icon: 'calendar' as IconName, tone: 'success' as const, hint: 'Scheduled sessions' },
    { label: 'Shortlisted', value: stats.shortlisted, icon: 'star' as IconName, tone: 'accent' as const, hint: 'In active review' },
    { label: 'Offers', value: stats.offers_received, icon: 'award' as IconName, tone: 'secondary' as const, hint: 'Received offers' },
  ]

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      applied: 'badge-info',
      screening: 'badge-warning',
      shortlisted: 'badge-success',
      interview: 'badge-purple',
      offer: 'badge-info',
      rejected: 'badge-danger',
    }
    return colors[status.toLowerCase()] || 'badge-info'
  }

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  }

  return (
    <div className="space-y-6 sm:space-y-7">
      <PageHero
        eyebrow="Candidate workspace"
        icon="user"
        title={
          <>
            Welcome back, <span className="text-gradient">{userName.split(' ')[0]}</span>
          </>
        }
        subtitle="Track your applications, prepare for interviews and keep your profile ahead of the pack."
        meta={
          <>
            <span className="chip">
              <Icon name="eye" size={12} />
              {loading ? '—' : stats.profile_views} profile views
            </span>
            <span className="chip">
              <Icon name="sparkles" size={12} />
              AI-matched roles
            </span>
            <span className="chip">
              <Icon name="shield" size={12} />
              NDA verified
            </span>
          </>
        }
        actions={
          <>
            <button onClick={() => navigate('/candidate/jobs')} className="btn-primary flex-1 sm:flex-none">
              <Icon name="search" size={16} />
              Browse jobs
            </button>
            <button onClick={() => navigate('/candidate/profile')} className="btn-outline flex-1 sm:flex-none">
              <Icon name="edit" size={16} />
              Update profile
            </button>
          </>
        }
      />

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {statCards.map((stat) => (
          <StatTile
            key={stat.label}
            label={stat.label}
            value={stat.value}
            icon={stat.icon}
            tone={stat.tone}
            hint={stat.hint}
            loading={loading}
          />
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 lg:gap-6">
        {/* Recent Applications */}
        <SectionCard
          title="Recent applications"
          subtitle="Your latest submissions"
          icon="clipboard"
          action={
            <button
              onClick={() => navigate('/candidate/applied-jobs')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[hsl(var(--primary))] hover:underline"
            >
              View all <Icon name="arrow-right" size={13} />
            </button>
          }
        >
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-[4.5rem] animate-pulse rounded-xl bg-[hsl(var(--muted))]" />
              ))}
            </div>
          ) : recentApplications.length === 0 ? (
            <div className="empty-state">
              <span className="empty-state-icon">
                <Icon name="file-text" size={26} />
              </span>
              <p className="empty-state-text">No applications yet</p>
              <button onClick={() => navigate('/candidate/jobs')} className="mt-3 text-sm font-semibold text-[hsl(var(--primary))] hover:underline">
                Start applying →
              </button>
            </div>
          ) : (
            <div className="space-y-2.5">
              {recentApplications.map((app) => (
                <button
                  key={app.id}
                  onClick={() => navigate('/candidate/applied-jobs')}
                  className="group flex w-full items-center justify-between gap-3 rounded-xl border border-transparent bg-[hsl(var(--muted)/0.45)] p-3.5 text-left transition-all duration-300 hover:-translate-y-0.5 hover:border-[hsl(var(--primary)/0.25)] hover:bg-[hsl(var(--primary)/0.06)] hover:shadow-soft"
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-soft text-[hsl(var(--primary))]">
                      <Icon name="briefcase" size={17} />
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold text-[hsl(var(--foreground))]">{app.job_title}</span>
                      <span className="block truncate text-xs text-[hsl(var(--muted-foreground))]">{app.company || 'Company'}</span>
                    </span>
                  </span>
                  <span className="flex shrink-0 flex-col items-end gap-1">
                    <span className={`badge ${getStatusColor(app.status)}`}>
                      {app.status.charAt(0).toUpperCase() + app.status.slice(1)}
                    </span>
                    <span className="flex items-center gap-1 text-[10px] text-[hsl(var(--muted-foreground))]">
                      <Icon name="clock" size={10} />
                      {formatDate(app.applied_date)}
                    </span>
                  </span>
                </button>
              ))}
            </div>
          )}
        </SectionCard>

        {/* Upcoming Interviews */}
        <SectionCard
          title="Upcoming interviews"
          subtitle="Your next conversations"
          icon="calendar"
          action={
            <button
              onClick={() => navigate('/candidate/interviews')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[hsl(var(--primary))] hover:underline"
            >
              View all <Icon name="arrow-right" size={13} />
            </button>
          }
        >
          {loading ? (
            <div className="space-y-3">
              {[1, 2].map((i) => (
                <div key={i} className="h-24 animate-pulse rounded-xl bg-[hsl(var(--muted))]" />
              ))}
            </div>
          ) : upcomingInterviews.length === 0 ? (
            <div className="empty-state">
              <span className="empty-state-icon">
                <Icon name="calendar" size={26} />
              </span>
              <p className="empty-state-text">No upcoming interviews</p>
              <p className="mt-1 text-xs text-[hsl(var(--muted-foreground))]">Keep applying — your next interview is close.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {upcomingInterviews.map((interview) => (
                <div
                  key={interview.id}
                  className="relative overflow-hidden rounded-xl border border-[hsl(var(--primary)/0.2)] bg-brand-soft p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[hsl(var(--foreground))]">{interview.job_title}</p>
                      <p className="truncate text-xs text-[hsl(var(--muted-foreground))]">{interview.company || 'Company'}</p>
                    </div>
                    <div className="shrink-0 rounded-lg bg-[hsl(var(--surface)/0.8)] px-2.5 py-1.5 text-center">
                      <p className="text-xs font-bold text-[hsl(var(--primary))]">{formatDate(interview.scheduled_date)}</p>
                      {interview.scheduled_time && (
                        <p className="text-[10px] text-[hsl(var(--muted-foreground))]">{interview.scheduled_time}</p>
                      )}
                    </div>
                  </div>
                  {interview.meeting_link && (
                    <div className="mt-3 flex gap-2">
                      <a
                        href={interview.meeting_link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-primary h-9 flex-1 !px-3 !text-xs"
                      >
                        <Icon name="video" size={14} />
                        Join meeting
                      </a>
                      <button
                        onClick={() => navigate('/candidate/interviews')}
                        className="btn-outline h-9 !px-3 !text-xs"
                      >
                        Details
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </SectionCard>
      </div>

      {/* Quick Actions */}
      <SectionCard title="Quick actions" subtitle="Jump straight to what matters" icon="zap">
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
          {quickActions.map((action) => (
            <button
              key={action.label}
              onClick={() => navigate(action.path)}
              className={`group flex flex-col items-start gap-2 rounded-xl border border-[hsl(var(--border)/0.8)] bg-gradient-to-br p-3.5 text-left transition-all duration-300 hover:-translate-y-1 hover:shadow-soft ${action.tone}`}
            >
              <span className="grid h-9 w-9 place-items-center rounded-lg bg-[hsl(var(--surface)/0.7)] shadow-sm transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3">
                <Icon name={action.icon} size={17} />
              </span>
              <span className="text-[13px] font-bold leading-tight text-[hsl(var(--foreground))]">{action.label}</span>
              <span className="text-[10px] leading-tight text-[hsl(var(--muted-foreground))]">{action.hint}</span>
            </button>
          ))}
        </div>
      </SectionCard>
    </div>
  )
}
