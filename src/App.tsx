import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import { AppShell } from '@/components/layout/AppShell'

import Login            from '@/pages/Login'
import Dashboard        from '@/pages/Dashboard'
import EntityRegistry   from '@/pages/EntityRegistry'
import SubmissionList   from '@/pages/SubmissionList'
import NewSubmission    from '@/pages/NewSubmission'
import SubmissionForm   from '@/pages/SubmissionForm'
import AnalystDashboard from '@/pages/AnalystDashboard'
import AdminPanel       from '@/pages/AdminPanel'
import type { Role } from '@/types'

function RequireAuth({ children, roles }: { children: React.ReactNode; roles?: Role[] }) {
  const { isAuthenticated, user } = useAuthStore()
  if (!isAuthenticated) return <Navigate to="/login" replace />
  if (roles && user && !roles.includes(user.role)) return <Navigate to="/dashboard" replace />
  return <>{children}</>
}

export default function App() {
  const { isAuthenticated } = useAuthStore()

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={
          isAuthenticated ? <Navigate to="/dashboard" replace /> : <Login />
        } />

        <Route element={<RequireAuth><AppShell /></RequireAuth>}>
          <Route path="/dashboard"       element={<Dashboard />} />
          <Route path="/entities"        element={<EntityRegistry />} />
          <Route path="/submissions"     element={<SubmissionList />} />
          <Route path="/submissions/new" element={<NewSubmission />} />
          <Route path="/submissions/:id" element={<SubmissionForm />} />
          <Route path="/review"          element={<RequireAuth roles={['analyst','admin']}><AnalystDashboard /></RequireAuth>} />
          <Route path="/users"           element={<RequireAuth roles={['admin']}><AdminPanel /></RequireAuth>} />
          <Route path="/settings"        element={<RequireAuth roles={['admin']}><AdminPanel /></RequireAuth>} />
        </Route>

        <Route path="/"  element={<Navigate to="/dashboard" replace />} />
        <Route path="*"  element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
