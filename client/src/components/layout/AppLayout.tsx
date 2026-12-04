import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { X } from 'lucide-react'
import AppSidebar from '@/components/task-board/AppSidebar'
import DashboardHeader from '@/components/task-board/DashboardHeader'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar'
import { Skeleton } from '@/components/ui/skeleton'
import { useApp } from '@/context/app-context'

// Shell for every signed-in page. Redirects to /login when there is no session.
function AppLayout() {
  const { currentUser, isCheckingSession, isLoading, actionError, clearActionError } = useApp()
  const location = useLocation()

  if (isCheckingSession) {
    return (
      <div className="flex min-h-svh items-center justify-center text-sm text-muted-foreground">Loading...</div>
    )
  }

  if (!currentUser) {
    if (location.pathname === '/') return <Outlet />
    return <Navigate to="/login" state={{ from: location.pathname }} replace />
  }

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <DashboardHeader />
        <main className="min-w-0 flex-1 space-y-6 px-3 py-5 sm:px-4 sm:py-6 md:px-8 md:py-8 lg:px-10">
          {actionError && (
            <Alert variant="destructive" className="flex items-start justify-between gap-2">
              <AlertDescription>{actionError}</AlertDescription>
              <Button variant="ghost" size="icon-sm" aria-label="Dismiss error" onClick={clearActionError}>
                <X />
              </Button>
            </Alert>
          )}
          {isLoading ? (
            <div className="space-y-4">
              <Skeleton className="h-8 w-48" />
              <div className="grid gap-4 md:grid-cols-3">
                {[0, 1, 2].map((item) => (
                  <Skeleton key={item} className="h-48 w-full" />
                ))}
              </div>
            </div>
          ) : (
            <Outlet />
          )}
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}

export default AppLayout
