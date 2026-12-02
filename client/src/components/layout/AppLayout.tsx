import { Navigate, Outlet, useLocation } from 'react-router-dom'
import AppSidebar from '@/components/task-board/AppSidebar'
import DashboardHeader from '@/components/task-board/DashboardHeader'
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar'
import { useApp } from '@/context/app-context'

// Shell for every signed-in page. Redirects to /login when there is no session.
function AppLayout() {
  const { currentUser } = useApp()
  const location = useLocation()

  if (!currentUser) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />
  }

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <DashboardHeader />
        <main className="flex-1 p-4 md:p-6">
          <Outlet />
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}

export default AppLayout
