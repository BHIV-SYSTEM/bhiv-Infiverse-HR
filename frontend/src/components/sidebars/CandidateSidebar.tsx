import PortalSidebar, { type PortalNavItem } from './PortalSidebar'

const navItems: PortalNavItem[] = [
  { title: 'Dashboard', path: '/candidate/dashboard', icon: 'dashboard', group: 'Workspace' },
  { title: 'My Profile', path: '/candidate/profile', icon: 'user', group: 'Workspace' },
  { title: 'Browse Jobs', path: '/candidate/jobs', icon: 'search', group: 'Workspace' },
  { title: 'Applied Jobs', path: '/candidate/applied-jobs', icon: 'clipboard', group: 'Workspace' },
  { title: 'Interviews', path: '/candidate/interviews', icon: 'calendar', group: 'Workspace' },
  { title: 'My Tasks', path: '/candidate/tasks', icon: 'check-square', group: 'Growth' },
  { title: 'Feedback', path: '/candidate/feedback', icon: 'star', group: 'Growth' },
  { title: 'CV Builder', path: '/candidate/cv-builder', icon: 'file-text', group: 'Growth' },
]

export default function CandidateSidebar() {
  return (
    <PortalSidebar
      roleLabel="Candidate Space"
      roleIcon="user"
      items={navItems}
      profilePath="/candidate/profile"
      defaultName="Candidate"
      defaultEmail="candidate@sampada.hr"
      rootPath="/candidate/dashboard"
    />
  )
}
