import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import AdminRoute from '@/components/layout/AdminRoute'
import AppLayout from '@/components/layout/AppLayout'
import { TooltipProvider } from '@/components/ui/tooltip'
import AppProvider from '@/context/AppProvider'
import DashboardPage from '@/pages/DashboardPage'
import LoginPage from '@/pages/LoginPage'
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
            <Route path="/login" element={<LoginPage />} />
            <Route element={<AppLayout />}>
              <Route index element={<DashboardPage />} />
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
        </TooltipProvider>
      </AppProvider>
    </BrowserRouter>
  )
}

export default App
