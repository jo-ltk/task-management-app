import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import AdminRoute from '@/components/layout/AdminRoute'
import AppLayout from '@/components/layout/AppLayout'
import { Toaster } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import AppProvider from '@/context/AppProvider'
import DashboardPage from '@/pages/DashboardPage'
import LandingPage from '@/pages/LandingPage'
import ProfilePage from '@/pages/ProfilePage'
import ProjectDetailsPage from '@/pages/ProjectDetailsPage'
import ProjectsPage from '@/pages/ProjectsPage'
import RolesPage from '@/pages/RolesPage'
import TasksPage from '@/pages/TasksPage'
import UsersPage from '@/pages/UsersPage'

function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <TooltipProvider>
          <Routes>
            <Route path="/login" element={<Navigate to="/?signin=1" replace />} />
            <Route element={<AppLayout />}>
              <Route index element={<LandingPage />} />
              <Route path="dashboard" element={<DashboardPage />} />
              <Route path="tasks" element={<TasksPage />} />
              <Route path="projects" element={<ProjectsPage />} />
              <Route path="projects/:projectId" element={<ProjectDetailsPage />} />
              <Route path="profile" element={<ProfilePage />} />
              <Route element={<AdminRoute />}>
                <Route path="users" element={<UsersPage />} />
                <Route path="roles" element={<RolesPage />} />
              </Route>
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          <Toaster />
        </TooltipProvider>
      </AppProvider>
    </BrowserRouter>
  )
}

export default App
