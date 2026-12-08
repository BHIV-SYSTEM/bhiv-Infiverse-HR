import { Outlet } from 'react-router-dom'
import RoleNavbar from '../navbars/RoleNavbar'
import CandidateSidebar from '../sidebars/CandidateSidebar'
import { CandidateTasksProvider } from '../../context/CandidateTasksContext'
import { SidebarProvider, useSidebar } from '../../context/SidebarContext'
import { AuroraBackground, MobileDock } from '../ui'

function CandidateLayoutContent() {
  const { isCollapsed, isMobileOpen, closeMobile } = useSidebar()

  return (
    <div className="relative min-h-screen text-[hsl(var(--foreground))] transition-colors duration-300">
      <AuroraBackground variant="candidate" intensity={2} iconCount={6} />
      <RoleNavbar role="candidate" />

      {/* Mobile Overlay */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm transition-opacity duration-300 lg:hidden"
          onClick={closeMobile}
          aria-hidden="true"
        />
      )}

      <div className="flex">
        <CandidateSidebar />
        <main
          className={`min-w-0 flex-1 pb-24 pt-20 transition-all duration-300 ease-spring lg:pb-10 lg:pt-24 ${
            isCollapsed ? 'lg:ml-[5.25rem]' : 'lg:ml-[17rem]'
          }`}
        >
          <div className="container-responsive page-enter">
            <CandidateTasksProvider>
              <Outlet />
            </CandidateTasksProvider>
          </div>
        </main>
      </div>

      <MobileDock role="candidate" />
    </div>
  )
}

export default function CandidateLayout() {
  return (
    <SidebarProvider>
      <CandidateLayoutContent />
    </SidebarProvider>
  )
}
