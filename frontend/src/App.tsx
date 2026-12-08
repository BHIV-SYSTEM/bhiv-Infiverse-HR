import { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import SplashScreen from './components/SplashScreen'
import LandingPage from './pages/LandingPage'
import AuthPage from './pages/auth/AuthPage'
import AdminLoginPage from './pages/auth/AdminLoginPage'
import InviteSignupPage from './pages/auth/InviteSignupPage'
import AdminTenantsPage from './pages/admin/AdminTenantsPage'
import { ThemeProvider } from './context/ThemeContext'
import { AuthProvider, useAuth } from './context/AuthContext'
import ProtectedRoute, { PublicRoute } from './components/ProtectedRoute'
import NdaGate from './components/NdaGate'

// Layouts
import CandidateLayout from './components/layouts/CandidateLayout'
import RecruiterLayout from './components/layouts/RecruiterLayout'
import ClientLayout from './components/layouts/ClientLayout'

// Candidate Pages
import CandidateDashboard from './pages/candidate/Dashboard'
import CandidateProfile from './pages/candidate/Profile'
import JobSearch from './pages/candidate/JobSearch'
import AppliedJobs from './pages/candidate/AppliedJobs'
import CandidateInterviews from './pages/candidate/Interviews'
import CandidateTasks from './pages/candidate/Tasks'
import CandidateTaskDetail from './pages/candidate/TaskDetail'
import CandidateFeedback from './pages/candidate/Feedback'
import CvBuilder from './pages/candidate/CvBuilder'

// Recruiter Pages
import RecruiterDashboard from './pages/recruiter/Dashboard'
import JobCreation from './pages/recruiter/JobCreation'
import ApplicantsMatching from './pages/recruiter/ApplicantsMatching'
import FeedbackForm from './pages/recruiter/FeedbackForm'
import AutomationPanel from './pages/recruiter/AutomationPanel'
import CandidateSearch from './pages/recruiter/CandidateSearch'
import BatchUpload from './pages/recruiter/BatchUpload'
import BatchOperations from './pages/recruiter/BatchOperations'
import InterviewScheduling from './pages/recruiter/InterviewScheduling'
import ExportReports from './pages/recruiter/ExportReports'
import ClientJobsMonitor from './pages/recruiter/ClientJobsMonitor'

import ValuesAssessment from './pages/recruiter/ValuesAssessment'

// Client Pages
import ClientDashboard from './pages/client/ClientDashboard'
import ClientJobPosting from './pages/client/ClientJobPosting'
import ClientCandidates from './pages/client/ClientCandidates'
import MatchResults from './pages/client/MatchResults'
import ClientReports from './pages/client/ClientReports'
import LiveRecruiterMonitoring from './pages/client/LiveRecruiterMonitoring'
import SubClients from './pages/client/SubClients'
import NdaApprovalsPage from './pages/client/NdaApprovalsPage'
import ControlCenter from './pages/control/ControlCenter'

function HomeRedirect() {
  const { user, userRole, loading } = useAuth()

  if (loading) {
    return (
      <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[hsl(var(--background))]">
        <div className="absolute h-72 w-72 rounded-full bg-[hsl(var(--primary)/0.18)] blur-3xl animate-pulse" />
        <div className="relative flex flex-col items-center gap-4">
          <div className="relative h-14 w-14">
            <div className="absolute inset-0 rounded-2xl border-2 border-[hsl(var(--primary)/0.25)]" />
            <div className="absolute inset-0 animate-spin rounded-2xl border-2 border-transparent border-t-[hsl(var(--primary))] border-r-[hsl(var(--secondary))]" />
            <div className="absolute inset-[10px] rounded-lg bg-brand-gradient opacity-90" />
          </div>
          <p className="text-sm font-medium text-[hsl(var(--muted-foreground))]">Preparing your workspace…</p>
        </div>
      </div>
    )
  }

  const roleRedirects: Record<string, string> = {
    candidate: '/candidate/dashboard',
    recruiter: '/recruiter',
    client: '/client',
    // Platform admins get their own console (tenant hierarchy), not the Control Center.
    admin: '/admin/tenants',
  }

  if (user) {
    const role = userRole || user.role || 'candidate'
    return <Navigate to={roleRedirects[role] || '/candidate/dashboard'} replace />
  }
  return <Navigate to="/auth" replace />
}

function App() {
  const [showSplash, setShowSplash] = useState(true)

  useEffect(() => {
    // Check if splash has been shown in this session
    const splashShown = sessionStorage.getItem('splashShown')
    if (splashShown) {
      setShowSplash(false)
    }
  }, [])

  const handleSplashComplete = () => {
    sessionStorage.setItem('splashShown', 'true')
    setShowSplash(false)
  }

  return (
    <AuthProvider>
      <ThemeProvider>
        {showSplash ? (
          <SplashScreen onComplete={handleSplashComplete} />
        ) : (
          <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<HomeRedirect />} />
              <Route path="/welcome" element={<LandingPage />} />
              <Route path="/auth" element={<PublicRoute><AuthPage /></PublicRoute>} />
              {/* Tenanted invite link — public, single-use; the recipient
                  creates their own Client-Portal account (never the admin). */}
              <Route path="/invite/:token" element={<InviteSignupPage />} />

              {/* Platform admin (multi-tenant hierarchy) — the admin link */}
              <Route path="/admin" element={<Navigate to="/admin/login" replace />} />
              <Route path="/admin/login" element={<PublicRoute><AdminLoginPage /></PublicRoute>} />
              <Route
                path="/admin/tenants"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminTenantsPage />
                  </ProtectedRoute>
                }
              />
              {/* NDA approvals live with the OWNING COMPANY (tenant subset
                  only). The central admin has no NDA access (tenancy audit). */}
              <Route
                path="/control"
                element={
                  <ProtectedRoute allowedRoles={['client', 'recruiter', 'admin']}>
                    <ControlCenter />
                  </ProtectedRoute>
                }
              />

              {/* Candidate Routes - Protected for 'candidate' role only.
                  NdaGate walls the whole candidate tree until the uploaded
                  NDA is VERIFIED (guests bypass; backend gates too). */}
              <Route path="/candidate" element={
                <ProtectedRoute allowedRoles={['candidate']}>
                  <NdaGate>
                    <CandidateLayout />
                  </NdaGate>
                </ProtectedRoute>
              }>
                <Route index element={<Navigate to="/candidate/dashboard" replace />} />
                <Route path="dashboard" element={<CandidateDashboard />} />
                <Route path="profile" element={<CandidateProfile />} />
                <Route path="jobs" element={<JobSearch />} />
                <Route path="applied-jobs" element={<AppliedJobs />} />
                <Route path="interviews" element={<CandidateInterviews />} />
                <Route path="tasks" element={<CandidateTasks />} />
                <Route path="tasks/:taskId" element={<CandidateTaskDetail />} />
                <Route path="feedback" element={<CandidateFeedback />} />
                <Route path="cv-builder" element={<CvBuilder />} />
              </Route>

              {/* Recruiter Routes - Protected for 'recruiter' role only */}
              <Route path="/recruiter" element={
                <ProtectedRoute allowedRoles={['recruiter']}>
                  <RecruiterLayout />
                </ProtectedRoute>
              }>
                <Route index element={<RecruiterDashboard />} />
                <Route path="create-job" element={<JobCreation />} />
                <Route path="upload-candidates" element={<BatchUpload />} />
                <Route path="jobs" element={<RecruiterDashboard />} />
                <Route path="candidates" element={<Navigate to="/recruiter/candidate-search" replace />} />
                <Route path="candidate-search" element={<CandidateSearch />} />
                <Route path="screening" element={<ApplicantsMatching />} />
                <Route path="applicants/:jobId" element={<ApplicantsMatching />} />
                <Route path="schedule-interview" element={<InterviewScheduling />} />
                <Route path="values-assessment" element={<ValuesAssessment />} />
                <Route path="feedback/:candidateId" element={<FeedbackForm />} />
                <Route path="export-reports" element={<ExportReports />} />
                <Route path="client-jobs" element={<ClientJobsMonitor />} />

                <Route path="batch-operations" element={<BatchOperations />} />
                <Route path="automation" element={<AutomationPanel />} />
                <Route path="reports" element={<ExportReports />} />
                <Route path="cv-builder" element={<CvBuilder />} />
              </Route>

              {/* Client Routes - Protected for 'client' role only */}
              <Route path="/client" element={
                <ProtectedRoute allowedRoles={['client']}>
                  <ClientLayout />
                </ProtectedRoute>
              }>
                <Route index element={<ClientDashboard />} />
                <Route path="dashboard" element={<ClientDashboard />} />
                <Route path="jobs" element={<ClientJobPosting />} />
                <Route path="candidates" element={<ClientCandidates />} />
                <Route path="matches" element={<MatchResults />} />
                <Route path="live-monitoring" element={<LiveRecruiterMonitoring />} />
                <Route path="reports" element={<ClientReports />} />
                <Route path="sub-clients" element={<SubClients />} />
                <Route path="ndas" element={<NdaApprovalsPage />} />
              </Route>

              {/* Fallback - re-evaluate via HomeRedirect */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
            <Toaster
              position="top-right"
              containerStyle={{ top: 80, right: 16 }}
              toastOptions={{
                duration: 5000,
                className: 'sampada-toast',
                style: {
                  background: 'hsl(var(--popover))',
                  color: 'hsl(var(--popover-foreground))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '14px',
                  padding: '14px 16px',
                  fontWeight: 500,
                  boxShadow: 'var(--shadow-lg)',
                  backdropFilter: 'blur(16px)',
                },
                success: {
                  iconTheme: {
                    primary: 'hsl(var(--success))',
                    secondary: 'hsl(var(--success-foreground))',
                  },
                },
                error: {
                  iconTheme: {
                    primary: 'hsl(var(--destructive))',
                    secondary: 'hsl(var(--destructive-foreground))',
                  },
                },
              }}
            />
          </BrowserRouter>
        )}
      </ThemeProvider>
    </AuthProvider>
  )
}

export default App
